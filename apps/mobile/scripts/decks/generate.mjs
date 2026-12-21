import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";

const require = createRequire(import.meta.url);
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(SCRIPT_DIR, "sources");
const outDir = path.join(SCRIPT_DIR, "../../assets/decks");
const deckMapPath = path.join(SCRIPT_DIR, "../../src/shared/cards/deck.ts");
const cc0Sheet = await sharp(path.join(refDir, "english-pattern-cc0.svg"), { density: 144, limitInputPixels: false }).png().toBuffer();
const W = 240;
const H = 336;
const PIXEL_RATIO = 2;
const SVG_BASE_DENSITY = 72;
const MAX_GLYPH_HEIGHT = 1.03;
const INDEX = { x: 35, top: 10, capHeight: 54, maxWidth: 58, suitY: 95, suitSize: 50 };
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["spades", "hearts", "diamonds", "clubs"];
const RED = ["hearts", "diamonds"];
const COURTS = ["J", "Q", "K"];

const font = (name, file) => opentype.loadSync(require.resolve(`@fontsource/${name}/files/${file}`));
const FONTS = {
  jostBold: font("jost", "jost-latin-700-normal.woff"),
  rokkitt: font("rokkitt", "rokkitt-latin-800-normal.woff"),
  sancreek: font("sancreek", "sancreek-latin-400-normal.woff"),
};

const SUIT_PATHS = {
  hearts: "M50 94 C50 94 2 62 2 31 C2 13 14 2 28 2 C39 2 46 9 50 18 C54 9 61 2 72 2 C86 2 98 13 98 31 C98 62 50 94 50 94 Z",
  diamonds: "M50 0 L88 50 L50 100 L12 50 Z",
  spades: "M50 0 C50 0 2 33 2 61 C2 77 13 87 27 87 C37 87 44 82 47 76 C46 87 41 94 31 100 L69 100 C59 94 54 87 53 76 C56 82 63 87 73 87 C87 87 98 77 98 61 C98 33 50 0 50 0 Z",
  clubs: "M50 2 A23 23 0 0 1 66 41 A23 23 0 1 1 54 77 C55 87 60 94 69 100 L31 100 C40 94 45 87 46 77 A23 23 0 1 1 34 41 A23 23 0 0 1 50 2 Z",
};

const PIPS = {
  A: [[0.5, 0.5]],
  2: [[0.5, 0], [0.5, 1]],
  3: [[0.5, 0], [0.5, 0.5], [0.5, 1]],
  4: [[0, 0], [1, 0], [0, 1], [1, 1]],
  5: [[0, 0], [1, 0], [0.5, 0.5], [0, 1], [1, 1]],
  6: [[0, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
  7: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
  8: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0.5, 0.75], [0, 1], [1, 1]],
  9: [[0, 0], [1, 0], [0, 1 / 3], [1, 1 / 3], [0.5, 0.5], [0, 2 / 3], [1, 2 / 3], [0, 1], [1, 1]],
  10: [[0, 0], [1, 0], [0.5, 1 / 6], [0, 1 / 3], [1, 1 / 3], [0, 2 / 3], [1, 2 / 3], [0.5, 5 / 6], [0, 1], [1, 1]],
};

function suitPath(suit, cx, cy, size, attrs, inverted = false) {
  const rotation = inverted ? ` rotate(180 ${cx} ${cy})` : "";
  return `<path d="${SUIT_PATHS[suit]}" transform="${rotation} translate(${cx - size / 2} ${cy - size / 2}) scale(${size / 100})" ${attrs}/>`;
}

function suitOutline(suit, cx, cy, size, color, width, inverted = false) {
  return suitPath(suit, cx, cy, size, `fill="none" stroke="${color}" stroke-width="${(width * 100) / size}" stroke-linejoin="round"`, inverted);
}

function text(fontName, value, { x, top, capHeight, fill, maxWidth = Infinity, squeeze = 1, fitHeight = true }) {
  const fontFile = FONTS[fontName];
  const reference = fontFile.getPath("H", 0, 0, 100).getBoundingBox();
  const size = (capHeight / (reference.y2 - reference.y1)) * 100;
  const glyphs = fontFile.getPath(value, 0, 0, size);
  const box = glyphs.getBoundingBox();
  const scaleX = Math.min(squeeze, maxWidth / (box.x2 - box.x1));
  const width = (box.x2 - box.x1) * scaleX;
  const scaleY = fitHeight ? Math.min(1, (capHeight * MAX_GLYPH_HEIGHT) / (box.y2 - box.y1)) : 1;
  const baseline = top + capHeight - (fitHeight ? Math.max(0, box.y2 * scaleY - capHeight * (MAX_GLYPH_HEIGHT - 1)) : 0);
  return `<path d="${glyphs.toPathData(2)}" fill="${fill}" transform="translate(${x - width / 2 - box.x1 * scaleX} ${baseline}) scale(${scaleX} ${scaleY})"/>`;
}

function cornerIndex(fontName, rank, suit, fill, { squeeze = 1 } = {}) {
  const { x, top, capHeight, maxWidth, suitY, suitSize } = INDEX;
  return text(fontName, rank, { x, top, capHeight, fill, maxWidth, squeeze }) + suitPath(suit, x, suitY, suitSize, `fill="${fill}"`);
}

function pipLayout(rank, area) {
  return PIPS[rank].map(([col, row]) => ({
    x: area.left + col * (area.right - area.left),
    y: area.top + row * (area.bottom - area.top),
    inverted: row > 0.5,
  }));
}

function svg(body, { background = "white", border = "#888", radius = 14, borderWidth = 1.5 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}">
<defs><clipPath id="card"><rect x="0" y="0" width="${W}" height="${H}" rx="${radius}"/></clipPath></defs>
<g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="${background}"/>${body}</g>
<rect x="${borderWidth / 2}" y="${borderWidth / 2}" width="${W - borderWidth}" height="${H - borderWidth}" rx="${radius - borderWidth / 2}" fill="none" stroke="${border}" stroke-width="${borderWidth}"/>
</svg>`;
}

function rotated(body) {
  return `<g transform="rotate(180 ${W / 2} ${H / 2})">${body}</g>`;
}

async function dataUri(buffer) {
  const png = await sharp(buffer).png().toBuffer();
  return `data:image/png;base64,${png.toString("base64")}`;
}

function image(href, x, y, width, height, aspect = "none") {
  return `<image xlink:href="${href}" href="${href}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="${aspect}"/>`;
}

async function inkLayer(src, box, color, { erase = [], strength = 1.5, threshold = 25 } = {}) {
  const [left, top, right, bottom] = box;
  const width = right - left + 1;
  const height = bottom - top + 1;
  const scale = 4;
  const { data, info } = await sharp(src)
    .extract({ left, top, width, height })
    .resize({ width: width * scale, height: height * scale, kernel: "lanczos3" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [r, g, b] = color;
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const x = (i % info.width) / scale;
    const y = Math.floor(i / info.width) / scale;
    const erased = erase.some(([ex1, ey1, ex2, ey2]) => x >= ex1 && x <= ex2 && y >= ey1 && y <= ey2);
    const alpha = erased ? 0 : Math.max(0, Math.min(255, (255 - data[i * 3 + 1] - threshold) * strength));
    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = alpha;
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

async function cropUpscaled(src, box) {
  const [left, top, right, bottom] = box;
  return sharp(src)
    .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
    .resize({ width: W * PIXEL_RATIO, height: H * PIXEL_RATIO, kernel: "lanczos3", fit: "fill" })
    .sharpen({ sigma: 0.8 })
    .png()
    .toBuffer();
}

async function cc0Art(rank, suit) {
  const column = RANKS.indexOf(rank);
  const row = SUITS.indexOf(suit);
  return sharp(cc0Sheet, { limitInputPixels: false })
    .extract({ left: (30 + column * 390 + 48) * 2, top: (30 + row * 570 + 24) * 2, width: 528, height: 984 })
    .png()
    .toBuffer();
}

function hex(color) {
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
}

const zodiac = {
  red: "#E3141B",
  black: "#1C1C1C",
  ref: () => path.join(refDir, "zodiac.jpeg"),
  cards: { J: [10, 37, 124, 197], Q: [129, 37, 243, 197], K: [247, 37, 362, 197], JOKER: [485, 37, 600, 197] },
  color(suit) {
    return RED.includes(suit) ? this.red : this.black;
  },
  index(rank, suit, color) {
    return cornerIndex("jostBold", rank, suit, color);
  },
  pip(suit, x, y, size, color, inverted) {
    return [
      suitOutline(suit, x, y, size, color, 1.8, inverted),
      suitOutline(suit, x, y, size * 0.76, color, 1.6, inverted),
      suitPath(suit, x, y, size * 0.52, `fill="${color}"`, inverted),
    ].join("");
  },
  async face(rank, suit) {
    const color = this.color(suit);
    const index = this.index(rank, suit, color);
    let middle = "";
    if (rank === "A") {
      for (let ring = 0; ring < 8; ring++) {
        const size = 112 * (1 - ring * 0.11);
        middle += suitOutline(suit, W / 2, H / 2, size, color, 1.6);
      }
      middle += suitPath(suit, W / 2, H / 2, 12, `fill="${color}"`);
    } else if (COURTS.includes(rank)) {
      const box = this.cards[rank];
      const ink = await inkLayer(this.ref(), box, hex(color), { erase: [[0, 0, 26, 50], [box[2] - box[0] - 24, box[3] - box[1] - 42, 999, 999], [0, 0, 999, 4], [0, 0, 4, 999], [box[2] - box[0] - 4, 0, 999, 999], [0, box[3] - box[1] - 4, 999, 999]] });
      middle = image(await dataUri(ink), 34, 48, W - 68, H - 96);
    } else {
      const size = Number(rank) > 6 ? 36 : 40;
      middle = pipLayout(rank, { left: 88, right: 152, top: 62, bottom: 274 })
        .map((pip) => this.pip(suit, pip.x, pip.y, size, color, pip.inverted))
        .join("");
    }
    return svg(middle + index + rotated(index), { border: "#6E6E6E", radius: 16 });
  },
  async joker() {
    const box = this.cards.JOKER;
    const ink = await inkLayer(this.ref(), box, hex(this.red), { erase: [[0, 0, 999, 26], [0, box[3] - box[1] - 26, 999, 999], [0, 0, 4, 999], [box[2] - box[0] - 4, 0, 999, 999]] });
    const label = text("jostBold", "JOKER", { x: 72, top: 12, capHeight: 28, fill: this.red, fitHeight: false });
    return svg(image(await dataUri(ink), 12, 17, W - 24, H - 34) + label + rotated(label), { border: "#6E6E6E", radius: 16 });
  },
  async back() {
    return svg(image(await dataUri(await cropUpscaled(this.ref(), [490, 416, 596, 577])), 0, 0, W, H), { border: "#6E6E6E", radius: 16, background: "#B5121B" });
  },
};

const cartoon = {
  red: "#D7262E",
  black: "#141414",
  ref: () => path.join(refDir, "cartoon.jpeg"),
  cards: { K: [23, 49, 198, 292], Q: [23, 319, 198, 561], J: [218, 319, 393, 561] },
  color(suit) {
    return RED.includes(suit) ? this.red : this.black;
  },
  index(rank, suit, color) {
    return cornerIndex("sancreek", rank, suit, color);
  },
  async court(rank, suit) {
    const art = { x: 41, y: 57, width: 158, height: 222 };
    const base = await dataUri(await cropUpscaled(this.ref(), this.cards[rank]));
    const cover = `<rect x="${art.x}" y="${art.y}" width="${art.width * 0.165}" height="${art.height * 0.265}" fill="white"/>`;
    const clip = `<defs><clipPath id="art"><rect x="${art.x + 2}" y="${art.y + 2}" width="${art.width - 4}" height="${art.height - 4}" rx="12"/></clipPath></defs>`;
    const index = this.index(rank, suit, this.color(suit));
    return svg(`${clip}<g clip-path="url(#art)">${image(base, art.x, art.y, art.width, art.height)}</g>` + cover + rotated(cover) + index + rotated(index), { border: "#BDBDBD", radius: 14 });
  },
  sunburst(cx, cy) {
    let rays = "";
    for (let ray = 0; ray < 72; ray++) {
      const angle = (ray / 72) * Math.PI * 2;
      const length = ray % 2 === 0 ? 98 : 80;
      const x1 = cx + Math.cos(angle) * 40;
      const y1 = cy + Math.sin(angle) * 40;
      const x2 = cx + Math.cos(angle) * length;
      const y2 = cy + Math.sin(angle) * length;
      rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#F4C21A" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="70" fill="#FFF6C8"/>${rays}`;
  },
  sword(cx, cy) {
    return `<g transform="translate(${cx} ${cy})">
<polygon points="0,-58 7,-44 7,30 -7,30 -7,-44" fill="#E9E9E9" stroke="#3A3A3A" stroke-width="1.5"/>
<line x1="0" y1="-50" x2="0" y2="28" stroke="#9C9C9C" stroke-width="2"/>
<rect x="-20" y="28" width="40" height="7" rx="2" fill="#5A5A5A" stroke="#222" stroke-width="1.5"/>
<rect x="-4" y="35" width="8" height="16" fill="#2E2E2E"/>
<circle cx="0" cy="55" r="5" fill="#5A5A5A" stroke="#222" stroke-width="1.5"/></g>`;
  },
  ace(suit) {
    const color = this.color(suit);
    const dark = RED.includes(suit) ? "#7E0E14" : "#000";
    const gradient = `<defs><radialGradient id="pip" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="${RED.includes(suit) ? "#F0565C" : "#6A6A6A"}"/><stop offset="100%" stop-color="${RED.includes(suit) ? "#A3141B" : "#151515"}"/></radialGradient></defs>`;
    const index = this.index("A", suit, color);
    const middle = gradient + this.sunburst(W / 2, H / 2) + suitPath(suit, W / 2, H / 2, 124, `fill="url(#pip)" stroke="${dark}" stroke-width="${300 / 124}"`) + suitOutline(suit, W / 2, H / 2, 100, RED.includes(suit) ? "#F7A1A4" : "#8A8A8A", 1.5) + this.sword(W / 2, H / 2 - 2);
    return svg(middle + index + rotated(index), { border: "#BDBDBD", radius: 14 });
  },
  async face(rank, suit) {
    if (COURTS.includes(rank)) {
      return this.court(rank, suit);
    }
    if (rank === "A") {
      return this.ace(suit);
    }
    const color = this.color(suit);
    const index = this.index(rank, suit, color);
    const pips = pipLayout(rank, { left: 88, right: 152, top: 60, bottom: 276 })
      .map((pip) => suitPath(suit, pip.x, pip.y, 38, `fill="${color}"`, pip.inverted))
      .join("");
    return svg(pips + index + rotated(index), { border: "#BDBDBD", radius: 14 });
  },
  async joker() {
    const label = "JOKER"
      .split("")
      .map((letter, position) => text("sancreek", letter, { x: 27, top: 14 + position * 33, capHeight: 27, fill: this.red }))
      .join("");
    const star = `<polygon points="${starPoints(W / 2, H / 2, 62, 26)}" fill="${this.red}" stroke="#7E0E14" stroke-width="3"/><polygon points="${starPoints(W / 2, H / 2, 44, 18)}" fill="#F4C21A"/>`;
    return svg(this.sunburst(W / 2, H / 2) + star + label + rotated(label), { border: "#BDBDBD", radius: 14 });
  },
  async back() {
    return svg(image(await dataUri(await cropUpscaled(this.ref(), [413, 49, 589, 292])), 0, 0, W, H), { border: "#BDBDBD", radius: 14 });
  },
};

function starPoints(cx, cy, outer, inner) {
  const points = [];
  for (let point = 0; point < 10; point++) {
    const radius = point % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (point * Math.PI) / 5;
    points.push(`${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`);
  }
  return points.join(" ");
}

const jumbo = {
  red: "#D42530",
  black: "#121212",
  frameBlue: "#4479CC",
  frame: { left: 71, top: 78, right: 169, bottom: 258 },
  color(suit) {
    return RED.includes(suit) ? this.red : this.black;
  },
  index(rank, suit, color) {
    return cornerIndex("rokkitt", rank, suit, color, { squeeze: 0.9 });
  },
  frameRect() {
    const { left, top, right, bottom } = this.frame;
    return `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="none" stroke="${this.frameBlue}" stroke-width="2.2"/>`;
  },
  async face(rank, suit) {
    const color = this.color(suit);
    const index = this.index(rank, suit, color);
    const { left, top, right, bottom } = this.frame;
    let middle = "";
    if (rank === "A") {
      middle = suitPath(suit, (left + right) / 2, (top + bottom) / 2, 72, `fill="${color}"`);
    } else if (COURTS.includes(rank)) {
      middle = image(await dataUri(await cc0Art(rank, suit)), left + 1, top + 1, right - left - 2, bottom - top - 2, "xMidYMid slice");
    } else {
      middle = pipLayout(rank, { left: left + 23, right: right - 23, top: top + 24, bottom: bottom - 24 })
        .map((pip) => suitPath(suit, pip.x, pip.y, 29, `fill="${color}"`, pip.inverted))
        .join("");
    }
    return svg(middle + this.frameRect() + index + rotated(index), { border: "#B9B9B9", radius: 13 });
  },
  async joker() {
    const label = "JOKER"
      .split("")
      .map((letter, position) => text("rokkitt", letter, { x: 32, top: 14 + position * 35, capHeight: 29, fill: this.red }))
      .join("");
    const { left, top, right, bottom } = this.frame;
    const star = `<polygon points="${starPoints((left + right) / 2, (top + bottom) / 2, 44, 18)}" fill="${this.red}"/>`;
    return svg(star + this.frameRect() + label + rotated(label), { border: "#B9B9B9", radius: 13 });
  },
  async back() {
    const pattern = `<defs><pattern id="lattice" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#B3232C"/><path d="M0 0 L0 12 M0 0 L12 0" stroke="#E7A3A7" stroke-width="1.2"/></pattern></defs>`;
    return svg(pattern + `<rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="6" fill="url(#lattice)"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="6" fill="none" stroke="#B3232C" stroke-width="3"/>`, { border: "#B9B9B9", radius: 13 });
  },
};

const DECKS = { jumbo, zodiac, cartoon };
const FILES = [...SUITS.flatMap((suit) => RANKS.map((rank) => `${rank}-${suit}`)), "joker", "back"];

function deckMapSource() {
  const names = Object.keys(DECKS);
  const lines = [`export const DECK_IMAGES: Record<${names.map((name) => `"${name}"`).join(" | ")}, Record<string, number>> = {`];
  for (const name of names) {
    lines.push(`  ${name}: {`);
    for (const file of FILES) {
      const key = file.includes("-") ? `"${file}"` : file;
      lines.push(`    ${key}: require("../../../assets/decks/${name}/${file}.webp"),`);
    }
    lines.push("  },");
  }
  lines.push("};", "");
  return lines.join("\n");
}

for (const [name, deck] of Object.entries(DECKS)) {
  const dir = path.join(outDir, name);
  fs.mkdirSync(dir, { recursive: true });
  const write = async (file, content) => sharp(Buffer.from(content), { density: SVG_BASE_DENSITY * PIXEL_RATIO, limitInputPixels: false }).webp({ quality: 90, smartSubsample: true, effort: 4 }).toFile(path.join(dir, `${file}.webp`));
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      await write(`${rank}-${suit}`, await deck.face(rank, suit));
    }
  }
  await write("joker", await deck.joker());
  await write("back", await deck.back());
  console.log(`${name}: ${FILES.length} cartas`);
}
fs.writeFileSync(deckMapPath, deckMapSource());
