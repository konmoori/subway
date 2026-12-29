import { projects, archive, cabinItems, contact } from "../content.js";
import { show } from "./viewer.js";

// name, object center and size as percentages of the painted scene
const scenes = [
  [
    "cabin",
    cabinItems,
    [
      ["girl", 34, 47, 18, 46],
      ["ring", 39, 11, 6, 20],
      ["ad", 84, 25, 13, 35],
      ["bag", 51, 59, 14, 22],
      ["book", 73, 65, 19, 14],
    ],
  ],
  [
    "projects",
    projects,
    [
      ["poster", 29.2, 41.5, 17, 46],
      ["poster", 50.6, 41.5, 17.6, 46],
      ["poster", 72, 41.5, 17.5, 46],
    ],
  ],
  [
    "archive",
    archive,
    [
      ["drawer", 19.5, 47, 22, 37],
      ["book", 50, 61, 16, 12],
      ["screen", 77.3, 49, 9, 13],
    ],
  ],
  [
    "exit",
    contact,
    [
      ["mail", 13, 47, 13, 34],
      ["letter", 30, 54, 17, 19],
    ],
  ],
];
const transit = document.querySelector("#transit");
const transitTexture = new Image();
transitTexture.fetchPriority = "low";
transitTexture.src = "img/transit.png";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// Each cutout uses the original 1672 × 941 coordinate system. Switch all
// layers together after decoding, or retain the intact painting on failure.
async function mountCabin(scene) {
  const plate = new Image();
  plate.src = "img/cabin-empty.webp";
  const parts = {
    girl: [395, 230, 348, 625],
    ring: [605, 10, 96, 188],
    ad: [1290, 60, 230, 348],
    bag: [720, 425, 262, 250],
    book: [1040, 548, 350, 150],
  };
  const layers = Object.entries(parts).map(([kind, [x, y, w, h]]) => {
    const image = new Image();
    image.alt = "";
    image.className = "cutout part_" + kind;
    image.src = "img/cabin-" + kind + ".png";
    Object.assign(image.style, {
      left: (x / 1672) * 100 + "%",
      top: (y / 941) * 100 + "%",
      width: (w / 1672) * 100 + "%",
      height: (h / 941) * 100 + "%",
    });
    return image;
  });
  try {
    await Promise.all([plate, ...layers].map((image) => image.decode()));
    scene.prepend(...layers);
    scene.classList.add("layered");
  } catch {
    console.warn("객실 레이어를 읽지 못해 원본을 표시합니다.");
  }
}
mountCabin(document.getElementById("cabin"));

// The fixed inset hides the old front. Decode both before revealing either.
const stationParts = {
  archive: ["drawer", 280, 339, 94, 76],
  exit: ["mail", 149, 371, 164, 312],
};
async function mountStationPart(scene, [kind, x, y, w, h]) {
  const layers = ["inside", "front"].map((side) => {
    const image = new Image();
    image.alt = "";
    image.className =
      "station_part " + (side === "front" ? "part_" + kind : "inset_" + kind);
    image.src = "img/" + kind + "-" + side + ".png";
    Object.assign(image.style, {
      left: (x / 1672) * 100 + "%",
      top: (y / 941) * 100 + "%",
      width: (w / 1672) * 100 + "%",
      height: (h / 941) * 100 + "%",
    });
    return image;
  });
  try {
    await Promise.all(layers.map((layer) => layer.decode()));
    scene.prepend(...layers);
  } catch {
    console.warn("사물 레이어 대신 원본을 표시합니다.", kind);
  }
}

// 장면의 사물과 안내 버튼을 같은 순서의 콘텐츠에 연결
const panels = scenes.map(([id, items, spots]) => {
  const scene = document.getElementById(id);
  const panel = document.getElementById(id + "Panel");
  const title = panel.querySelector("h2").textContent;
  const buttons = scene.querySelectorAll(".spot");
  const shortcuts = panel.querySelectorAll('[aria-haspopup="dialog"]');

  items.forEach((item, j) => {
    const [kind, x, y, w, h] = spots[j];
    const spot = buttons[j];
    const shortcut = shortcuts[j];
    spot.setAttribute("aria-label", item.name);
    spot.querySelector("span").textContent = item.name;
    shortcut.textContent = item.name;
    Object.assign(spot.style, {
      left: x - w / 2 + "%",
      top: y - h / 2 + "%",
      width: w + "%",
      height: h + "%",
    });
    // Only the other scenes use background crops.
    if (id !== "cabin" && stationParts[id]?.[0] !== kind)
      Object.assign(spot.style, {
        backgroundSize: 10000 / w + "% " + 10000 / h + "%",
        backgroundPosition:
          ((x - w / 2) / (100 - w)) * 100 +
          "% " +
          ((y - h / 2) / (100 - h)) * 100 +
          "%",
      });
    shortcut.onclick = spot.onclick = () => {
      if (!reduced.matches) {
        scene.style.transformOrigin = x + "% " + y + "%";
        spot.classList.add("selected");
        scene.classList.add("zoomed");
      }
      show(item, title);
    };
  });
  return panel;
});

// 스크롤 진행률에 따른 장면 전환
export function travel(t, index) {
  const distance = Math.min(...[3.75, 5.25, 6.75].map((n) => Math.abs(t - n)));
  const close = reduced.matches
    ? 0
    : gsap.utils.clamp(0, 1, (0.54 - distance) / 0.36);
  transit.style.display = close ? "flex" : "none";
  transit.style.setProperty("--gap", 100 * (1 - close) + "%");
  transit.style.setProperty("--pass", ((t * 4) % 1) * 240 - 70 + "vw");
  scenes.forEach(([id], i) => {
    const scene = document.getElementById(id);
    const active = i + 1 === index;
    if (index >= i || active) scene.classList.add("loaded");
    scene.hidden = !active;
    if (index >= i && !scene.dataset.ready) {
      scene.dataset.ready = "true";
      if (stationParts[id]) mountStationPart(scene, stationParts[id]);
      const image = new Image();
      image.src = "img/" + id + ".webp";
    }
    scene.inert = !active || !!close;
    panels[i].hidden = !active || !!close || t < 2.95;
    if (!active) return;
    scene.style.scale = reduced.matches ? 1 : 1 + 0.04 * (1 - close);
    if (id === "exit") {
      const progress = reduced.matches
        ? 0
        : gsap.utils.clamp(0, 1, (t - 7.25) / 0.75);
      scene.style.scale = 1 + 0.08 * progress;
      scene.style.translate = "0 " + progress * 2 + "%";
      scene.style.filter = "brightness(" + (1 + progress * 0.17) + ")";
      const doll = scene.querySelector(".walker");
      doll.style.bottom =
        15 + progress * 43 + Math.abs(Math.sin(progress * 32)) + "%";
      doll.style.scale = 1 - progress * 0.55;
      doll.style.rotate = Math.sin(progress * 32) * 3 + "deg";
    }
  });
  document.querySelector("#train").style.visibility = index
    ? "hidden"
    : "visible";
  document.querySelector("#platform").style.visibility = index
    ? "hidden"
    : "visible";
}
