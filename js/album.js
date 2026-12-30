export const album = document.querySelector(".album");
const pages = album.querySelector(".album_photos");
const counter = album.querySelector("output");
const hint = album.querySelector(".album_hint");
const single = matchMedia("(max-width: 720px)");
const track = album.querySelector(".album_track");
const cards = [];
let first = 0;
let wheelSum = 0, lastWheel = 0, lastTurn = -Infinity;

function render() {
  const count = single.matches ? 1 : 2;
  first -= first % count;
  const total = Math.ceil(cards.length / count);
  const page = first / count + 1;
  pages.replaceChildren(...cards.slice(first, first + count));
  for (const card of cards.slice(first + count, first + 2 * count)) {
    card.querySelector("img").loading = "eager";
  }
  counter.value = page + " / " + total;
  track.style.setProperty("--progress", (100 * page / total) + "%");
  track.style.setProperty("--step", (100 / total) + "%");
  hint.textContent = page === total ? "↑ 위로 스크롤" : "↓ 아래로 스크롤";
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
      label.textContent = caption;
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
single.addEventListener("change", () => { if (album.open) render(); });
album.addEventListener("keydown", event => {
  const step = {ArrowLeft:-1, ArrowUp:-1, PageUp:-1, ArrowRight:1, ArrowDown:1, PageDown:1}[event.key];
  if (!step) return;
  event.preventDefault();
  move(step);
});

album.addEventListener("wheel", event => {
  if (event.ctrlKey || !event.deltaY || album.scrollHeight > album.clientHeight + 2 && !pages.contains(event.target)) return;
  event.preventDefault();
  const now = performance.now();
  if (now - lastWheel > 160 || wheelSum * event.deltaY < 0) wheelSum = 0;
  lastWheel = now;
  if (now - lastTurn < 360) return;
  wheelSum += event.deltaY * (event.deltaMode === 0 ? 1 : 40);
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
  if (Math.abs(dy) > Math.max(36, Math.abs(dx))) move(Math.sign(dy));
});
