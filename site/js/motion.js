import { travel } from "./scenes.js";
gsap.registerPlugin(ScrollTrigger);
const stops = [0, 3, 4.5, 6, 8];
const nav = document.querySelector("nav");
function go(i) {
  scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * stops[i]) / 8);
  driver.scrollTrigger.update();
  driver.progress(stops[i] / 8);
  render(stops[i]);
}
// 노선도와 종착역의 이동 버튼 연결
nav.querySelectorAll("button").forEach((button, i) => {
  button.onclick = () => go(i);
});
document.querySelectorAll("#exitPanel [data-stop]").forEach((button) => {
  button.onclick = () => go(Number(button.dataset.stop));
});
home.onclick = () => go(0);
skip.onclick = board.onclick = () => go(1);
const intro = gsap.timeline({ paused: true });
intro
  .fromTo(
    "#train",
    { xPercent: -102, x: 0 },
    { xPercent: 0, duration: 1.18, ease: "power1.out" },
    0,
  )
  .to("#train", { x: 5, y: 2, duration: 0.09, yoyo: true, repeat: 1 }, 1.16)
  .to("#left", { xPercent: -100, duration: 0.54, ease: "power2.inOut" }, 1.38)
  .to("#right", { xPercent: 100, duration: 0.54, ease: "power2.inOut" }, 1.38)
  .to("#train", { scale: 4.3, duration: 0.83, ease: "power2.in" }, 1.85)
  .to("#white", { opacity: 1, duration: 0.42, ease: "power1.inOut" }, 2.2)
  .set("#cabin", { opacity: 1 }, 2.65)
  .to("#white", { opacity: 0, duration: 0.32 }, 2.68);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function render(t) {
  const index = [2.65, 3.75, 5.25, 6.75].filter((x) => t >= x).length;
  travel(t, index);
  intro.time(reduced.matches ? (index ? 3 : 0) : Math.min(3, t));
  board.style.display = t > 0.18 ? "none" : "grid";
  skip.hidden = t >= 2.65;
  Array.from(nav.children).forEach((b, i) =>
    i === index ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"),
  );
}
const state = { t: 0 };
const driver = gsap.to(state, {
  t: 8,
  ease: "none",
  onUpdate: () => render(state.t),
  scrollTrigger: { start: 0, end: "max", scrub: reduced.matches ? true : 0.35 },
});
render(state.t);
// Complete a station change if scrolling stops while the doors obscure the view.
let settleTimer;
addEventListener("scroll", () => {
  clearTimeout(settleTimer);
  if (reduced.matches) return;
  settleTimer = setTimeout(() => {
    const t = (8 * scrollY) / (document.documentElement.scrollHeight - innerHeight);
    const mid = [3.75, 5.25, 6.75].find((n) => Math.abs(t - n) < 0.54);
    if (mid && !document.querySelector("dialog[open]")) {
      scrollTo({
        top:
          ((mid + (t >= mid ? 0.57 : -0.57)) *
            (document.documentElement.scrollHeight - innerHeight)) /
          8,
        behavior: "smooth",
      });
    }
  }, 600);
});
