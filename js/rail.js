import { archive, journey } from "../content.js";

const find = name => document.querySelector("." + name);
const practice = find("practice");
const study = find("study");
const cinema = find("cinema");
const inspect = find("inspect");
export const railCases = [practice, study, cinema, find("invite")];
const pad = n => String(n).padStart(2, "0");

const sideways = matchMedia("(pointer: coarse)");
const phone = matchMedia("(pointer: coarse) and (max-width: 700px), (pointer: coarse) and (max-height: 500px)");

// 목록·작품집·확대 보기에서 같은 이동 규칙을 사용한다.
function navigation(panel, draw) {
  const hint = panel.querySelector(".folio_hint");
  function updateHint() {
    hint.textContent = sideways.matches ? "↔ 좌우로 스크롤" : "↕ 위아래 스크롤";
  }
  updateHint();
  sideways.addEventListener("change", updateHint);
  const track = panel.querySelector(".album_track");
  const slider = track.querySelector("input");
  slider.oninput = () => move(slider.valueAsNumber - 1);
  for (const button of panel.querySelectorAll(".page_arrow")) {
    button.onclick = () => move(current + Number(button.dataset.step));
  }
  let current = 0;
  let count = 1;
  function move(index, length = count) {
    const backwards = index < current;
    count = length;
    current = (index + count) % count;
    panel.querySelector("output").value = pad(current + 1) + " / " + pad(count);
    panel.classList.toggle("backwards", backwards);
    slider.max = count;
    slider.value = current + 1;
    slider.setAttribute("aria-valuetext", (current + 1) + " / " + count);
    track.style.setProperty("--progress", (100 * (current + 1) / count) + "%");
    track.style.setProperty("--step", (100 / count) + "%");
    draw(current);
  }
  // 한 번의 휠 입력과 뒤따르는 관성은 한 장으로 처리한다.
  let delta = 0;
  let last = 0;
  let turned = false;
  function canPage(direction) {
    if (panel.classList.contains("actual")) return false;
    if (sideways.matches) return true;
    return direction > 0
      ? panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2
      : panel.scrollTop <= 2;
  }
  panel.addEventListener("wheel", event => {
    const amount = sideways.matches ? event.deltaX : event.deltaY;
    if (event.ctrlKey || !amount || !canPage(amount)) return;
    event.preventDefault();
    const now = performance.now();
    if (now - last > 160 || delta * amount < 0) {
      delta = 0;
      turned = false;
    }
    last = now;
    if (turned) return;
    delta += amount * (event.deltaMode ? 40 : 1);
    if (Math.abs(delta) < 38) return;
    turned = true;
    move(current + Math.sign(delta));
  }, { passive: false });
  panel.onkeydown = event => {
    if (event.target === slider) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageDown", "PageUp"].includes(event.key)) {
      event.preventDefault();
      move(current + (["ArrowRight", "PageDown", "ArrowDown"].includes(event.key) ? 1 : -1));
    }
  };
  let origin;
  let startTop;
  panel.ontouchstart = event => {
    startTop = panel.scrollTop;
    origin = !event.target.closest(".page_arrow") && event.target !== slider && event.touches.length === 1 && !panel.classList.contains("actual")
      ? event.touches[0] : null;
  };
  // 작은 가로 화면에서는 안내 문구까지 읽은 뒤 다음 장으로 넘긴다.
  panel.ontouchmove = event => {
    if (sideways.matches || !origin || event.touches.length !== 1) return;
    panel.scrollTop = startTop + origin.clientY - event.touches[0].clientY;
  };
  panel.ontouchcancel = () => { origin = null; };
  panel.ontouchend = event => {
    if (!origin) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - origin.clientX;
    const dy = origin.clientY - touch.clientY;
    const [along, across] = sideways.matches ? [-dx, dy] : [dy, dx];
    if (Math.abs(along) > Math.max(42, Math.abs(across)) && canPage(along) && Math.abs(startTop - panel.scrollTop) < 3) {
      if (event.cancelable) event.preventDefault();
      move(current + Math.sign(along));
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
// 확대창은 경량 사본을 즉시 보여준 뒤 마지막으로 선택한 원본만 교체한다.
let zoomVersion = 0;
let detailTimer;
function cancelDetail() {
  clearTimeout(detailTimer);
  zoomVersion++;
}
inspect.addEventListener("close", cancelDetail);
const enlarge = navigation(inspect, async index => {
  actual(false);
  cancelDetail();
  const version = zoomVersion;
  const items = collection;
  const item = items[index];
  const small = await prepare(item, "high");
  if (version !== zoomVersion || !inspect.open) return;
  // 목록에서 쓰는 이미지 요소를 옮기지 않는다.
  const picture = small.cloneNode();
  picture.draggable = false;
  full.replaceChildren(picture);
  for (const offset of [1, -1, 2, -2]) {
    prepare(items[(index + offset + items.length) % items.length]);
  }
  detailTimer = setTimeout(async () => {
    if (version !== zoomVersion || !inspect.open) return;
    const original = new Image();
    original.src = item.src;
    try {
      await original.decode();
      if (version === zoomVersion && inspect.open) picture.src = item.src;
    } catch {
      // 네트워크가 느리거나 원본을 읽지 못해도 현재 작품은 유지한다.
    }
  }, 180);
});
function preview(items, index) {
  collection = items;
  inspect.querySelector("h2").textContent = items === images ? "개인디자인" : "실무디자인";
  enlarge(index, items.length);
  inspect.showModal();
}

// 목록용 사본만 미리 해독하고, 확대할 때는 원본을 사용한다.
const readyImages = new Map();
function prepare(item, priority = "low") {
  const cached = readyImages.get(item);
  if (cached) {
    if (priority === "high") cached.image.fetchPriority = priority;
    return cached.ready;
  }
  const image = new Image();
  image.alt = item.title;
  image.decoding = "async";
  image.fetchPriority = priority;
  image.src = "img/preview/" + item.src.split("/").pop().replace(/\.[^.]+$/, ".webp");
  const ready = image.decode().catch(async () => {
    image.src = item.src;
    await image.decode();
  }).then(() => image).catch(() => {
    readyImages.delete(item);
    return image;
  });
  readyImages.set(item, { image, ready });
  return ready;
}

// 이전 장을 유지한 채 새 장이 모두 준비되면 한 번에 교체한다.
// 연속 스크롤 중 늦게 도착한 응답이 최신 페이지를 덮지 않도록 한다.
function renderPages(panel, itemsPerPage, paint) {
  let revision = 0;
  return async (items, index) => {
    const token = ++revision;
    const count = Math.ceil(items.length / itemsPerPage);
    function group(offset) {
      const start = ((index + offset + count) % count) * itemsPerPage;
      return items.slice(start, start + itemsPerPage);
    }
    const visible = group(0).map(item => prepare(item, "high"));
    const images = await Promise.all(visible);
    if (token !== revision || !panel.open) return;
    paint(images, items, index * itemsPerPage);
    for (const item of [...group(1), ...group(-1)]) prepare(item);
  };
}


// 실무 기록. 필터를 바꾸면 첫 장부터 다시 보여준다.
const { digital, print } = archive[0];
const sets = [[...digital, ...print], digital, print];
const tabs = [...document.querySelectorAll(".folio_tabs button")];
let filtered;
const size = 6;
const grid = find("proofs");
const drawGrid = renderPages(practice, size, (pictures, items, start) => {
  const buttons = pictures.map((picture, offset) => {
    const button = document.createElement("button");
    button.type = "button";
    button.append(picture);
    button.onclick = () => preview(items, start + offset);
    return button;
  });
  grid.replaceChildren(...buttons);
});
const page = navigation(practice, index => drawGrid(filtered, index));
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
// 휴대폰에서는 앨범 자체로 감상하고 확대 버튼을 포커스 대상에서 제외한다.
function syncBookZoom() {
  book.disabled = phone.matches;
  if (phone.matches) {
    book.removeAttribute("aria-label");
    if (inspect.open && collection === images) inspect.close();
  } else {
    book.setAttribute("aria-label", "현재 작품 확대");
  }
}
syncBookZoom();
phone.addEventListener("change", syncBookZoom);
const drawBook = renderPages(study, 1, ([art], items, index) => {
  book.replaceChildren(art);
  book.onclick = () => preview(items, index);
});
const turn = navigation(study, index => drawBook(images, index));

// 기록실이 실제로 보인 뒤 첫 화면 분량만 요청한다.
const archiveEntry = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  archiveEntry.disconnect();
  for (const item of [...digital.slice(0, size), images[0]]) prepare(item);
});
archiveEntry.observe(document.querySelector("#archive"));

// 영상 전환 시에는 항상 음소거로 시작한다.
const player = cinema.querySelector("video");
// 영상에서만 브라우저의 저장 메뉴를 제한한다.
player.addEventListener("contextmenu", event => event.preventDefault());
player.addEventListener("dragstart", event => event.preventDefault());
const films = find("film_list");
// 웹용 MP4는 전체 다운로드를 기다리지 않고 브라우저가 직접 재생한다.
const loading = cinema.querySelector(".film_loading");
const message = cinema.querySelector("output");
let selection = 0;
function stopFilm() {
  selection++;
  player.pause();
  player.removeAttribute("src");
  player.load();
  loading.hidden = message.hidden = true;
}
function filmMessage(text) {
  loading.hidden = true;
  message.value = text;
  message.hidden = false;
}
player.addEventListener("waiting", () => {
  if (cinema.open && !player.paused && !player.error) loading.hidden = false;
});
for (const event of ["playing", "canplay", "ended"]) {
  player.addEventListener(event, () => { loading.hidden = true; });
}
player.addEventListener("playing", () => { message.hidden = true; });
player.addEventListener("error", () => {
  if (cinema.open && player.error) filmMessage("영상을 열 수 없습니다. 썸네일을 눌러 다시 시도해 주세요.");
});
function selectFilm(index) {
  stopFilm();
  const active = selection;
  const [file, title, purpose, tools] = archive[2].films[index];
  player.poster = "media/" + file + ".jpg";
  player.setAttribute("aria-label", title);
  cinema.querySelector("p").textContent = [purpose, tools].filter(Boolean).join("  ·  ");
  [...films.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  loading.hidden = false;
  player.muted = true;
  player.src = "media/" + file + (file === "market" ? ".mp4" : "_web.mp4");
  player.play().catch(error => {
    if (selection === active && cinema.open && error.name === "NotAllowedError") {
      filmMessage("재생 버튼을 눌러 영상을 시작해 주세요.");
    }
  });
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
