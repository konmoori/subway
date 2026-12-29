import { profile, contact } from "../content.js";
const dialog = document.querySelector("dialog");
const body = dialog.querySelector("article");
const media = body.querySelector(".detail_media");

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
  document.documentElement.style.overflow = "hidden";
}
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
dialog.onclose = () => {
  media.replaceChildren();
  document.documentElement.style.overflow = "";
  document.querySelector(".selected")?.classList.remove("selected");
  document.querySelector(".zoomed")?.classList.remove("zoomed");
};
