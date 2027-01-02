export const album = document.querySelector(".album");
const pages = album.querySelector(".album_photos");
const counter = album.querySelector("output");
const hint = album.querySelector(".album_hint");
const sideways = matchMedia("(pointer: coarse), (max-width: 1024px)");
const single = matchMedia("(max-width: 720px)");
const track = album.querySelector(".album_track");
const cards = [];
const previous = album.querySelector('[data-step="-1"]');
const next = album.querySelector('[data-step="1"]');
previous.onclick = () => move(-1);
next.onclick = () => move(1);
let revision = 0;
let first = 0;
let wheelSum = 0, lastWheel = 0, lastTurn = -Infinity;

function render() {
  const count = single.matches ? 1 : 2;
  first -= first % count;
  const total = Math.ceil(cards.length / count);
  const page = first / count + 1;
  const token = ++revision;
  const visible = cards.slice(first, first + count);
  previous.disabled = page === 1;
  next.disabled = page === total;
  // 사진을 읽는 동안 이전 장을 유지하고, 뒤늦게 끝난 요청은 무시한다.
  const ready = visible.map(card => {
    const image = card.querySelector("img");
    image.loading = "eager";
    return image.decode();
  });
  Promise.allSettled(ready).then(() => {
    if (token !== revision || !album.open) return;
    pages.replaceChildren(...visible);
    for (const card of cards.slice(Math.max(0, first - count), first + 2 * count)) {
      card.querySelector("img").loading = "eager";
    }
  });
  counter.value = page + " / " + total;
  track.style.setProperty("--progress", (100 * page / total) + "%");
  track.style.setProperty("--step", (100 / total) + "%");
  const direction = sideways.matches ? "↔ 좌우로 스크롤" : "↕ 위아래 스크롤";
  pages.setAttribute("aria-label", "사진 일기장, " + direction.slice(2));
  hint.textContent = direction;
}

function move(step) {
  const target = first + step * (single.matches ? 1 : 2);
  if (target < 0 || target >= cards.length) return;
  first = target;
  render();
}

export function openAlbum(items) {
  if (!cards.length) {
    for (const {file, caption} of items) {
      const figure = document.createElement("figure");
      const image = new Image();
      image.loading = "lazy";
      image.src = "img/memories/" + file;
      image.alt = caption;
      image.draggable = false;
      const label = document.createElement("figcaption");
      // 파일 확장자와 영문 약어는 원래 자간으로 둔다.
      for (const part of caption.split(/([A-Za-z.]+)/)) {
        if (!/[A-Za-z]/.test(part)) label.append(part);
        else {
          const latin = document.createElement("span");
          latin.lang = "en";
          latin.textContent = part;
          label.append(latin);
        }
      }
      figure.append(image, label);
      cards.push(figure);
    }
  }
  first = wheelSum = 0;
  lastTurn = -Infinity;
  render();
  album.showModal();
  album.scrollTop = 0;
}
sideways.addEventListener("change", () => { if (album.open) render(); });
single.addEventListener("change", () => { if (album.open) render(); });
album.addEventListener("keydown", event => {
  const step = {ArrowLeft:-1, ArrowUp:-1, PageUp:-1, ArrowRight:1, ArrowDown:1, PageDown:1}[event.key];
  if (!step) return;
  event.preventDefault();
  move(step);
});

album.addEventListener("wheel", event => {
  const delta = sideways.matches ? event.deltaX : event.deltaY;
  if (event.ctrlKey || !delta || album.scrollHeight > album.clientHeight + 2 && !pages.contains(event.target)) return;
  event.preventDefault();
  const now = performance.now();
  if (now - lastWheel > 160 || wheelSum * delta < 0) wheelSum = 0;
  lastWheel = now;
  if (now - lastTurn < 360) return;
  wheelSum += delta * (event.deltaMode === 0 ? 1 : 40);
  if (Math.abs(wheelSum) < 35) return;
  move(Math.sign(wheelSum));
  wheelSum = 0;
  lastTurn = now;
}, {passive:false});

let touch;
pages.addEventListener("touchstart", e => {
  touch = e.touches.length === 1 ? e.touches[0] : null;
}, { passive:true });
pages.addEventListener("touchend", e => {
  if (!touch) return;
  const dy = touch.clientY - e.changedTouches[0].clientY;
  const dx = touch.clientX - e.changedTouches[0].clientX;
  touch = null;
  const [along, across] = sideways.matches ? [dx, dy] : [dy, dx];
  if (Math.abs(along) > Math.max(36, Math.abs(across))) move(Math.sign(along));
});
