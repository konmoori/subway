import { archive, journey } from "../content.js";

const find = name => document.querySelector("." + name);
const practice = find("practice");
const study = find("study");
const cinema = find("cinema");
const inspect = find("inspect");
export const railCases = [practice, study, cinema, find("invite")];
const pad = n => String(n).padStart(2, "0");

// 목록·작품집·확대 보기에서 같은 이동 규칙을 사용한다.
function navigation(panel, draw) {
  let current = 0;
  let count = 1;
  function move(index, length = count) {
    const backwards = index < current;
    count = length;
    current = (index + count) % count;
    panel.querySelector("output").value = pad(current + 1) + " / " + pad(count);
    panel.classList.toggle("backwards", backwards);
    draw(current);
  }
  // 한 번의 휠 입력과 뒤따르는 관성은 한 장으로 처리한다.
  let delta = 0;
  let last = 0;
  let turned = false;
  function canPage(direction) {
    if (panel.classList.contains("actual")) return false;
    return direction > 0
      ? panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2
      : panel.scrollTop <= 2;
  }
  panel.addEventListener("wheel", event => {
    if (event.ctrlKey || !event.deltaY || !canPage(event.deltaY)) return;
    event.preventDefault();
    const now = performance.now();
    if (now - last > 160 || delta * event.deltaY < 0) {
      delta = 0;
      turned = false;
    }
    last = now;
    if (turned) return;
    delta += event.deltaY * (event.deltaMode ? 40 : 1);
    if (Math.abs(delta) < 38) return;
    turned = true;
    move(current + Math.sign(delta));
  }, { passive: false });
  panel.onkeydown = event => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageDown", "PageUp"].includes(event.key)) {
      event.preventDefault();
      move(current + (["ArrowRight", "PageDown", "ArrowDown"].includes(event.key) ? 1 : -1));
    }
  };
  let origin;
  let startTop;
  panel.ontouchstart = event => {
    startTop = panel.scrollTop;
    origin = event.touches.length === 1 && !panel.classList.contains("actual")
      ? event.touches[0] : null;
  };
  // 작은 가로 화면에서는 안내 문구까지 읽은 뒤 다음 장으로 넘긴다.
  panel.ontouchmove = event => {
    if (!origin || event.touches.length !== 1) return;
    panel.scrollTop = startTop + origin.clientY - event.touches[0].clientY;
  };
  panel.ontouchcancel = () => { origin = null; };
  panel.ontouchend = event => {
    if (!origin) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - origin.clientX;
    const dy = origin.clientY - touch.clientY;
    if (Math.abs(dy) > Math.max(42, Math.abs(dx)) && canPage(dy) && Math.abs(startTop - panel.scrollTop) < 3) {
      if (event.cancelable) event.preventDefault();
      move(current + Math.sign(dy));
    }
    origin = null;
  };
  return move;
}

// 확대창은 아래 모달의 스크롤 잠금과 포커스를 유지한다.
let collection;
const full = find("full_art");
function actual(on) {
  inspect.classList.toggle("actual", on);
  full.setAttribute("aria-pressed", String(on));
  full.scrollTo(0, 0);
}
full.onclick = () => actual(!inspect.classList.contains("actual"));
inspect.onclick = event => {
  if (event.target === inspect) inspect.close();
};
const enlarge = navigation(inspect, index => {
  actual(false);
  const item = collection[index];
  full.firstElementChild.src = item.src;
  full.firstElementChild.alt = item.title;
  inspect.querySelector("h2").textContent = item.group === "SNS"
    ? "SNS " + pad(index + 1) + " · " + item.title : item.title;
});
function preview(items, index) {
  collection = items;
  enlarge(index, items.length);
  inspect.showModal();
}

// 실무 기록. 필터를 바꾸면 첫 장부터 다시 보여준다.
const { digital, print } = archive[0];
const sets = [[...digital, ...print], digital, print];
const tabs = [...document.querySelectorAll(".folio_tabs button")];
let filtered;
const size = 6;
const grid = find("proofs");
const page = navigation(practice, index => {
  grid.replaceChildren();
  const start = index * size;
  filtered.slice(start, start + size).forEach((item, offset) => {
    const button = document.createElement("button");
    button.type = "button";
    const img = new Image();
    img.src = item.src;
    img.alt = item.title;
    button.append(img);
    button.onclick = () => preview(filtered, start + offset);
    grid.append(button);
  });
});
function filter(index) {
  filtered = sets[index];
  tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === index)));
  page(0, Math.ceil(filtered.length / size));
}
tabs.forEach((tab, i) => {
  tab.querySelector("span").textContent = sets[i].length;
  tab.onclick = () => filter(i);
});

// 가죽 앨범 안쪽 종이에 한 작품씩 올린다.
const book = find("folio_book");
const images = archive[1].images;
const turn = navigation(study, index => {
  const art = new Image();
  art.alt = images[index].title;
  art.src = images[index].src;
  book.replaceChildren(art);
  book.onclick = () => preview(images, index);
});

// 영상 전환 시에는 항상 음소거로 시작한다.
const player = cinema.querySelector("video");
const films = find("film_list");
// 큰 원본은 저장소 제한에 맞게 나눈 조각을 순서대로 읽는다.
let request;
let movieUrl;
const loading = cinema.querySelector("output");
function stopFilm() {
  request?.abort();
  player.pause();
  player.removeAttribute("src");
  player.load();
  if (movieUrl) URL.revokeObjectURL(movieUrl);
  movieUrl = null;
  loading.hidden = true;
}
function playMuted(src) {
  player.muted = true;
  player.src = src;
  player.play().catch(error => {
    if (error.name !== "AbortError" && cinema.open) {
      loading.value = "재생 버튼을 눌러 영상을 시작해 주세요.";
      loading.hidden = false;
    }
  });
}
async function selectFilm(index) {
  stopFilm();
  const [file, title, purpose, tools, count] = archive[2].films[index];
  player.poster = "media/" + file + ".jpg";
  player.setAttribute("aria-label", title);
  cinema.querySelector("p").textContent = [purpose, tools].filter(Boolean).join("  ·  ");
  [...films.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  if (!count) {
    playMuted("media/" + file + ".mp4");
    return;
  }
  request = new AbortController();
  const { signal } = request;
  loading.hidden = false;
  try {
    const parts = [];
    for (let i = 1; i <= count; i++) {
      loading.value = "영상 준비 중 · " + i + " / " + count;
      const response = await fetch("media/" + file + "_" + i + ".mp4", { signal });
      if (!response.ok) throw Error("영상 조각 누락");
      parts.push(await response.blob());
    }
    if (signal.aborted) return;
    movieUrl = URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
    playMuted(movieUrl);
    loading.hidden = true;
  } catch (error) {
    if (!signal.aborted) loading.value = "영상을 열 수 없습니다. 썸네일을 눌러 다시 시도해 주세요.";
  }
}

archive[2].films.forEach(([file, title], i) => {
  const button = document.createElement("button");
  button.type = "button";
  const image = new Image();
  image.alt = "";
  image.loading = "lazy";
  image.src = "media/" + file + ".jpg";
  button.append(image, title);
  if (file !== "market") {
    const sound = document.createElement("span");
    sound.textContent = "소리 켜기";
    sound.className = "sound_hint";
    button.append(sound);
  }
  button.onclick = () => selectFilm(i);
  films.append(button);
});
cinema.addEventListener("close", stopFilm);

export function showRail(item) {
  const panel = railCases[[...archive, ...journey].indexOf(item)];
  if (panel === practice) filter(0);
  if (panel === study) turn(0, images.length);
  panel.showModal();
  if (panel === cinema) selectFilm(0);
  panel.scrollTop = 0;
}
