import { travel } from "./scenes.js";
gsap.registerPlugin(ScrollTrigger);
const stops = [0, 3, 4.5, 6, 7.32];
const stations = stops.slice(1, 4);
const hold = Number(
  getComputedStyle(document.body).getPropertyValue("--station_hold"),
);
const total = 8 + stations.length * hold;

// 주소창이 접혀도 역 사이의 거리와 열린 모달의 기준 높이를 유지한다.
const touchMode = matchMedia("(pointer: coarse)").matches;
let layoutWidth = 0;
let layoutHeight = 0;
let targetTime = 0;
function sizeJourney() {
  if (layoutWidth === innerWidth && Math.abs(layoutHeight - innerHeight) < layoutHeight * 0.32) return;
  layoutWidth = innerWidth;
  layoutHeight = innerHeight;
  const ruler = document.createElement("div");
  ruler.style.cssText = "position:fixed;height:100svh;visibility:hidden;pointer-events:none";
  document.body.append(ruler);
  layoutHeight = ruler.offsetHeight || innerHeight;
  ruler.remove();
  document.documentElement.style.setProperty("--panel-unit", layoutHeight / 100 + "px");
}
if (touchMode) {
  document.documentElement.classList.add("touch_journey");
  sizeJourney();
  addEventListener("resize", sizeJourney);
}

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
  if (touchMode) {
    setTouchTime(scrollDistance(stops[i]), 0);
    return;
  }
  scrollTo({ top: scrollPosition(stops[i]), behavior: "instant" });
  ScrollTrigger.update();
  driver.scrollTrigger.getTween()?.progress?.(1);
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
  .to("#inside", { clipPath: "inset(0% 0%)", duration: 0.54, ease: "power2.inOut" }, 1.38)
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
  paused: touchMode,
  scrollTrigger: touchMode ? undefined : { start: 0, end: "max", scrub: reduced.matches ? true : 0.35 },
});
render(motionTime(state.t));

// 터치 입력을 시간으로 직접 환산해 주소창이나 문서의 스크롤 범위에 의존하지 않는다.
function setTouchTime(value, duration = 0.18) {
  targetTime = gsap.utils.clamp(0, total, value);
  gsap.killTweensOf(driver);
  if (!duration || reduced.matches) {
    driver.progress(targetTime / total);
    return;
  }
  gsap.to(driver, { progress: targetTime / total, duration, ease: "power2.out" });
}
if (touchMode) {
  // 태블릿에 연결한 트랙패드와 키보드도 지원한다.
  addEventListener("wheel", event => {
    if (event.ctrlKey || document.querySelector("dialog[open]")) return;
    setTouchTime(targetTime + event.deltaY * (event.deltaMode ? 32 : 1) / layoutHeight);
    settle();
  }, { passive: true });
  addEventListener("keydown", event => {
    if (event.defaultPrevented || document.querySelector("dialog[open]")) return;
    const step = { ArrowDown: .16, ArrowUp: -.16, PageDown: .8, PageUp: -.8 }[event.key];
    if (step) {
      event.preventDefault();
      setTouchTime(targetTime + step);
      settle();
    }
  });
}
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
    swipe = { x: clientX, y: clientY, top: touchMode ? targetTime : scrollY, active: false };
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
    if (touchMode) {
      setTouchTime(swipe.top + dy * gain / layoutHeight);
      return;
    }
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

if (!touchMode) addEventListener("scroll", settle);
function settle() {
  clearTimeout(settleTimer);
  if (swipe || reduced.matches) return;
  settleTimer = setTimeout(() => {
    const t = motionTime(
      touchMode ? targetTime : (total * scrollY) / (document.documentElement.scrollHeight - innerHeight),
    );
    const mid = [3.75, 5.25, 6.75].find((n) => Math.abs(t - n) < 0.54);
    if (mid && !document.querySelector("dialog[open]")) {
      const station = mid + (t >= mid ? 0.57 : -0.57);
      if (touchMode) return setTouchTime(scrollDistance(station), 0.34);
      scrollTo({
        top: scrollPosition(station),
        behavior: "smooth",
      });
    }
  }, 600);
}
