import { cabinItems, projects } from "../content.js";
import { railCases, showRail } from "./rail.js";
const projectCase = document.querySelector(".project_case");
function openProject(item, index) {
  projectCase.querySelector(".project_label span").textContent =
    "PROJECT  /  " + String(index + 1).padStart(2, "0");
  const title = projectCase.querySelector("#projectTitle");
  title.textContent = item.name;
  title.lang = /[가-힣]/.test(item.name) ? "ko" : "en";
  projectCase.querySelector(".project_label small").textContent = item.type;
  const cover = projectCase.querySelector("img");
  [cover.src, cover.alt] = item.images[0];
  const actions = projectCase.querySelector(".project_links");
  actions.replaceChildren();
  for (const [label, url] of item.links) {
    if (!url) {
      const pending = document.createElement("button");
      pending.disabled = true;
      pending.textContent = "프로토타입 · 배포 준비 중";
      actions.append(pending);
      continue;
    }
    const action = document.createElement("a");
    action.href = url;
    action.target = "_blank";
    action.rel = "noopener noreferrer";
    action.textContent = label;
    action.setAttribute("aria-label", label + " (새 탭)");
    actions.append(action);
  }
  projectCase.showModal();
  projectCase.scrollTop = 0;
}
const ticket = document.querySelector(".ticket");
const certSign = document.querySelector(".cert_sign");
import { album, openAlbum } from "./album.js";
const toolsFrame = document.querySelector(".tools_frame");
const toolsItem = cabinItems[2];
function toolRow(list, values, icon) {
  const row = document.createElement("li");
  if (icon) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#tool" + icon[0].toUpperCase() + icon.slice(1));
    svg.setAttribute("aria-hidden", "true");
    svg.append(use);
    row.append(svg);
  }
  values.forEach((value, i) => {
    const el = document.createElement(["b", "span", "strong"][i]);
    el.textContent = value;
    row.append(el);
  });
  toolsFrame.querySelector(list).append(row);
}
toolsItem.skills.forEach(values => toolRow(".tools_list", values));
toolsFrame.querySelector(".tools_title strong").textContent = toolsItem.aiLevel;
toolsItem.aiTools.forEach(([icon, ...values]) => toolRow(".tools_ai", values, icon));

const careerFile = document.querySelector(".career_file");
careerFile.querySelectorAll("ol").forEach((list, index) => {
  for (const record of cabinItems[3].records[index]) {
    const row = document.createElement("li");
    ["span", "strong", "p"].forEach((tag, i) => {
      const field = document.createElement(tag);
      field.textContent = record[i];
      row.append(field);
    });
    list.append(row);
  }
});
// 끈과 그림자 여백을 제외한 안내판 하단에 승차권을 맞춘다.
const certBoard = certSign.querySelector(".cert_board");
function alignTicket() {
  if (!ticket.open) return;
  const gap = window.innerHeight - certBoard.getBoundingClientRect().bottom;
  ticket.style.setProperty("--ticket_bottom", Math.max(0, gap) + "px");
}
const signResize = new ResizeObserver(alignTicket);

// 모달 내부에서 더 이동할 수 없을 때 바깥 페이지로 스크롤이 이어지지 않게 한다.
let fingerY, fingerX;
document.addEventListener("touchstart", event => {
  fingerX = event.touches[0]?.clientX;
  fingerY = event.touches[0]?.clientY;
}, { passive: true });
document.addEventListener("touchmove", event => {
  if (!event.cancelable || event.touches.length !== 1 || window.visualViewport?.scale > 1) return;
  const popup = event.target.closest("dialog[open]");
  if (!popup || event.target.closest("video, input[type=range]")) return;
  const current = event.touches[0].clientY;
  const delta = fingerY - current;
  const horizontal = Math.abs(event.touches[0].clientX - fingerX) > Math.abs(delta);
  fingerX = event.touches[0].clientX;
  fingerY = current;
  if (horizontal) return;
  for (let el = event.target; el && popup.contains(el); el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    if (delta < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return;
  }
  event.preventDefault();
}, { passive: false });

// 역별 상세 팝업
export function show(item) {
  document.documentElement.style.overflow = "hidden";
  const projectIndex = projects.indexOf(item);
  if (projectIndex !== -1) return openProject(item, projectIndex);
  if (item === cabinItems[0]) {
    ticket.querySelector(".ticket_text").textContent = item.text;
    const portrait = ticket.querySelector("[data-portrait]");
    if (!portrait.hasAttribute("src")) portrait.src = portrait.dataset.portrait;
    ticket.showModal();
    alignTicket();
    signResize.observe(certSign);
    window.addEventListener("resize", alignTicket);
    return;
  }
  if (item === toolsItem) {
    toolsFrame.showModal();
    toolsFrame.scrollTop = 0;
    toolsFrame.querySelector(".tools_sheet").scrollTop = 0;
    return;
  }
  if (item === cabinItems[4]) {
    openAlbum(item.photos);
    return;
  }
  if (item === cabinItems[3]) {
    careerFile.showModal();
    careerFile.scrollTop = 0;
    return;
  }
  if (item === cabinItems[1]) {
    certSign.showModal();
    return;
  }
  showRail(item);
}

// 모든 팝업은 바깥 클릭, 닫기 버튼, Esc로 종료
for (const popup of [...railCases, ticket, certSign, careerFile, album, toolsFrame, projectCase]) {
  popup.onclick = (event) => {
    if (event.target === popup) popup.close();
  };
  popup.onclose = () => {
    if (popup === ticket) {
      signResize.disconnect();
      window.removeEventListener("resize", alignTicket);
    }
    document.documentElement.style.overflow = "";
    document.querySelector(".selected")?.classList.remove("selected");
    document.querySelector(".zoomed")?.classList.remove("zoomed");
  };
}
