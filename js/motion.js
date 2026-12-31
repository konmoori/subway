import { travel } from "./scenes.js";
gsap.registerPlugin(ScrollTrigger);
const stops = [0, 3, 4.5, 6, 7.32];
const stations = stops.slice(1, 4);
const hold = Number(
  getComputedStyle(document.body).getPropertyValue("--station_hold"),
);
const total = 8 + stations.length * hold;

// 정차 구간에서만 모션 진행을 멈춰 문과 계단의 이동 속도를 유지한다.
function motionTime(distance) {
  for (const station of stations) {
    distance -= gsap.utils.clamp(0, hold, distance - station);
  }
  return distance;
}

// 노선도와 자동 정차는 앞서 지나온 역의 추가 거리까지 포함한다.
function scrollDistance(time) {
  return time + stations.filter((station) => station < time).length * hold;
}

function scrollPosition(time) {
  return (
    ((document.documentElement.scrollHeight - innerHeight) *
      scrollDistance(time)) /
    total
  );
}

const nav = document.querySelector("nav");
function go(i) {
  // 진행 중인 자동 정차와 문 전환 보간을 끝내고 선택한 역으로 바로 이동한다.
  clearTimeout(settleTimer);
  swipe = null;
  scrollTo({ top: scrollPosition(stops[i]), behavior: "instant" });
  ScrollTrigger.update();
  driver.scrollTrigger.getTween()?.progress(1);
  driver.progress(scrollDistance(stops[i]) / total);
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
    i === index
      ? b.setAttribute("aria-current", "step")
      : b.removeAttribute("aria-current"),
  );
}
const state = { t: 0 };
const driver = gsap.to(state, {
  t: total,
  ease: "none",
  onUpdate: () => render(motionTime(state.t)),
  scrollTrigger: { start: 0, end: "max", scrub: reduced.matches ? true : 0.35 },
});
render(motionTime(state.t));
// 문이 화면을 가린 채 멈추면 가까운 쪽으로 이동한다.
let settleTimer;
let swipe = null;
// 손가락 이동에만 비례해 전진하고, 손을 떼면 관성으로 역을 건너뛰지 않는다.
// 태블릿은 기존 0.65를 유지하고, 모바일 화면만 살짝 빠르게 조정한다.
const touchGain = 0.65;
const mobileTouchGain = 2;
const mobileViewport = matchMedia("(max-width: 700px), (max-height: 500px)");
addEventListener(
  "touchstart",
  (event) => {
    swipe = null;
    if (
      event.touches.length !== 1 ||
      document.querySelector("dialog[open]") ||
      window.visualViewport?.scale > 1
    )
      return;
    clearTimeout(settleTimer);
    const { clientX, clientY } = event.touches[0];
    swipe = { x: clientX, y: clientY, top: scrollY, active: false };
  },
  { passive: true },
);
addEventListener(
  "touchmove",
  (event) => {
    if (!swipe || event.touches.length !== 1 || !event.cancelable) return;
    const { clientX, clientY } = event.touches[0];
    const dy = swipe.y - clientY;
    if (!swipe.active && Math.abs(clientX - swipe.x) > Math.abs(dy)) {
      swipe = null;
      return;
    }
    event.preventDefault();
    swipe.active = true;
    const gain = mobileViewport.matches ? mobileTouchGain : touchGain;
    scrollTo({ top: swipe.top + dy * gain, behavior: "instant" });
  },
  { passive: false },
);
function endSwipe() {
  const moved = swipe?.active;
  swipe = null;
  if (moved) settle();
}
addEventListener("touchend", endSwipe);
addEventListener("touchcancel", endSwipe);

addEventListener("scroll", settle);
function settle() {
  clearTimeout(settleTimer);
  if (swipe || reduced.matches) return;
  settleTimer = setTimeout(() => {
    const t = motionTime(
      (total * scrollY) / (document.documentElement.scrollHeight - innerHeight),
    );
    const mid = [3.75, 5.25, 6.75].find((n) => Math.abs(t - n) < 0.54);
    if (mid && !document.querySelector("dialog[open]")) {
      scrollTo({
        top: scrollPosition(mid + (t >= mid ? 0.57 : -0.57)),
        behavior: "smooth",
      });
    }
  }, 600);
}
