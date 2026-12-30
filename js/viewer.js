import { profile, contact, cabinItems } from "../content.js";
const dialog = document.querySelector("dialog");
const ticket = document.querySelector(".ticket");
const certSign = document.querySelector(".cert_sign");
import { album, openAlbum } from "./album.js";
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
const body = dialog.querySelector("article");
const media = body.querySelector(".detail_media");

// 끈과 그림자 여백을 제외한 안내판 하단에 승차권을 맞춘다.
const certBoard = certSign.querySelector(".cert_board");
function alignTicket() {
  if (!ticket.open) return;
  const gap = window.innerHeight - certBoard.getBoundingClientRect().bottom;
  ticket.style.setProperty("--ticket_bottom", Math.max(0, gap) + "px");
}
const signResize = new ResizeObserver(alignTicket);

// 개수가 달라지는 미디어와 링크만 동적으로 추가
function add(tag, value) {
  const el = document.createElement(tag);
  el.textContent = value;
  media.append(el);
  return el;
}
function link(title, url) {
  const a = add("a", title);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

// 공통 팝업에 선택한 항목을 표시
export function show(item, group) {
  document.documentElement.style.overflow = "hidden";
  if (item === cabinItems[0]) {
    ticket.querySelector(".ticket_text").textContent = item.text;
    ticket.showModal();
    alignTicket();
    signResize.observe(certSign);
    window.addEventListener("resize", alignTicket);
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
  media.replaceChildren();
  body.querySelector("small").textContent = group;
  body.querySelector("#detail").textContent = item.name;
  body.querySelector("strong").textContent = item.type;
  const description = body.querySelector(".detail_description");
  description.hidden = !item.text;
  description.textContent = item.text || "";
  for (const field of body.querySelectorAll("[data-field]")) {
    const value = item[field.dataset.field];
    field.hidden = !value;
    field.querySelector("p").textContent = value || "";
  }
  if (item.images?.length) {
    const img = add("img", "");
    let index = 0;
    function select(step) {
      index = (index + step + item.images.length) % item.images.length;
      [img.src, img.alt] = item.images[index];
      caption.textContent = index + 1 + " / " + item.images.length + "　" + img.alt;
    }
    const caption = add("p", "");
    select(0);
    if (item.images.length > 1) {
      add("button", "← 이전").onclick = () => select(-1);
      add("button", "다음 →").onclick = () => select(1);
    }
  }
  if (item.videos?.length) {
    const video = add("video", "");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    for (const [name, path] of item.videos) {
      if (!video.hasAttribute("src")) video.src = path;
      add("button", name).onclick = () => {
        video.src = path;
      };
    }
  }
  for (const [label, url] of item.links || [])
    if (url.startsWith("https://")) link(label + " ↗", url);
  if (item === contact[0]) {
    if (profile.email) link(profile.email, "mailto:" + profile.email);
    if (profile.phone) link(profile.phone, "tel:" + profile.phone);
  }
  if (item === contact[1] && profile.resume) {
    link("미리 보기 ↗", profile.resume);
    link("다운로드 ↓", profile.resume).download = "";
  }
  dialog.showModal();
}

// 모든 팝업은 바깥 클릭, 닫기 버튼, Esc로 종료
for (const popup of [dialog, ticket, certSign, careerFile, album]) {
  popup.onclick = (event) => {
    if (event.target === popup) popup.close();
  };
  popup.onclose = () => {
    if (popup === ticket) {
      signResize.disconnect();
      window.removeEventListener("resize", alignTicket);
    }
    media.replaceChildren();
    document.documentElement.style.overflow = "";
    document.querySelector(".selected")?.classList.remove("selected");
    document.querySelector(".zoomed")?.classList.remove("zoomed");
  };
}
