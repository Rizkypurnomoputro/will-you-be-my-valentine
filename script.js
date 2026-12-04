"use strict";

const $ = (s) => document.querySelector(s);
const titleEl = $(".title");
const buttons = $(".buttons");
const yesBtn = $(".btn--yes");
const noBtn = $(".btn--no");
const catImg = $(".cat-img");
const againBtn = $(".again");
const heartsEl = $(".hearts");
const canvas = $("#confetti");

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// cat-0 = start, cat-1..5 = after each "No", cat-yes = after "Yes"
const IMAGES = ["img/cat-0.gif", "img/cat-1.gif", "img/cat-2.jpg", "img/cat-3.jpg", "img/cat-4.jpg", "img/cat-5.jpg"];
const YES_IMAGE = "img/cat-yes.jpg";
const ALTS = [
  "A cat looking at you hopefully",
  "A cat looking surprised",
  "A cat with big pleading eyes",
  "A very sad cat",
  "A heartbroken cat",
  "A cat begging you to say yes",
];
const MESSAGES = [
  "No",
  "Are you sure?",
  "Really sure?",
  "If you say no, I will be really sad :(",
  "You’re breaking my heart 💔",
  "Just kidding, say yes please! ❤️",
];
const YES_SIZES = [1.8, 2.4, 3.0, 3.6, 4.2, 4.8]; // rem – Yes grows, but stays inside the screen
const MAX_NO = IMAGES.length - 1;

let noCount = 0;

function restart(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // re-trigger the CSS animation
  el.classList.add(cls);
}

function setImage(src, alt) {
  catImg.src = src;
  catImg.alt = alt;
  restart(catImg, "pop");
}

function setTitle(text) {
  titleEl.textContent = text;
  restart(titleEl, "pop-text");
}

function onNo() {
  if (noCount >= MAX_NO) return;
  noCount++;
  setImage(IMAGES[noCount], ALTS[noCount]);
  noBtn.textContent = MESSAGES[noCount];
  document.documentElement.style.setProperty("--yes-size", `${YES_SIZES[noCount]}rem`);
  restart(noBtn, "shake");
  if (noCount === MAX_NO) noBtn.disabled = true;
}

function onYes() {
  setTitle("Yayyy!! :3");
  setImage(YES_IMAGE, "A happy cat celebrating");
  buttons.hidden = true;
  againBtn.hidden = false;
  confetti();
}

function onAgain() {
  noCount = 0;
  noBtn.textContent = MESSAGES[0];
  noBtn.disabled = false;
  document.documentElement.style.removeProperty("--yes-size");
  buttons.hidden = false;
  againBtn.hidden = true;
  setTitle("Will you be my Valentine?");
  setImage(IMAGES[0], ALTS[0]);
}

yesBtn.addEventListener("click", onYes);
noBtn.addEventListener("click", onNo);
againBtn.addEventListener("click", onAgain);

// ---------- floating hearts ----------
function makeHearts() {
  if (reduceMotion) return;
  const colors = ["#f53699", "#ff8fc0", "#ffb3d4", "#e64980"];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 16; i++) {
    const h = document.createElement("span");
    h.className = "heart";
    h.textContent = "♥";
    h.style.cssText =
      `left:${Math.random() * 100}%;font-size:${1.6 + Math.random() * 2.6}rem;` +
      `color:${colors[i % colors.length]};animation-duration:${9 + Math.random() * 10}s;` +
      `animation-delay:${-Math.random() * 16}s`;
    frag.appendChild(h);
  }
  heartsEl.appendChild(frag);
}

// ---------- confetti (canvas, stops by itself after ~3.5s) ----------
function confetti() {
  if (reduceMotion) return;
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = (canvas.width = innerWidth * dpr);
  const h = (canvas.height = innerHeight * dpr);
  const colors = ["#f53699", "#ff8fc0", "#ffd43b", "#40c057", "#4dabf7", "#e64980"];
  const DURATION = 3500;
  canvas.hidden = false;

  const parts = Array.from({ length: 90 }, () => ({
    x: w / 2,
    y: h * 0.5,
    vx: (Math.random() - 0.5) * 20 * dpr,
    vy: (-Math.random() * 16 - 6) * dpr,
    size: (14 + Math.random() * 18) * dpr,
    rot: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.3,
    color: colors[(Math.random() * colors.length) | 0],
    char: Math.random() < 0.6 ? "♥" : "■",
  }));

  const start = performance.now();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  (function frame(now) {
    const t = now - start;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.vy += 0.35 * dpr;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - t / DURATION);
      ctx.fillStyle = p.color;
      ctx.font = `${p.size}px sans-serif`;
      ctx.fillText(p.char, 0, 0);
      ctx.restore();
    }
    if (t < DURATION) requestAnimationFrame(frame);
    else {
      ctx.clearRect(0, 0, w, h);
      canvas.hidden = true;
    }
  })(start);
}

makeHearts();

// Preload the other cat pictures once the page is idle (the big GIF no longer blocks first paint)
addEventListener("load", () => {
  const preload = () => [...IMAGES.slice(1), YES_IMAGE].forEach((src) => (new Image().src = src));
  "requestIdleCallback" in window ? requestIdleCallback(preload) : setTimeout(preload, 800);
});
