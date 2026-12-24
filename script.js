const cover = document.getElementById("cover");
const app = document.getElementById("app");

document.getElementById("open-btn").onclick = () => {
  cover.classList.add("hidden");
  app.classList.remove("hidden");
};

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");
const tracks = document.querySelectorAll(".track");
const np = document.getElementById("now-playing");
const audio = document.getElementById("audio");
const eq = document.getElementById("eq");

let musicStarted = false;
let fadeTimer;

function fadeIn(el, duration = 2500) {
  clearInterval(fadeTimer);
  el.volume = 0;
  const step = 0.04;
  const interval = duration * step;
  fadeTimer = setInterval(() => {
    if (el.volume + step >= 1) {
      el.volume = 1;
      clearInterval(fadeTimer);
    } else {
      el.volume += step;
    }
  }, interval);
}

function playTrack(btn, jumpToStart = true) {
  tracks.forEach(t => t.classList.remove("active"));
  btn.classList.add("active");
  np.textContent = btn.dataset.title;

  if (!btn.dataset.src) return;

  const start = jumpToStart ? Number(btn.dataset.start || 0) : 0;
  const sameFile = audio.src.endsWith(btn.dataset.src);

  const go = () => {
    audio.currentTime = start;
    audio.play().then(() => fadeIn(audio)).catch(() => {});
  };

  if (!sameFile) {
    audio.src = btn.dataset.src;
    audio.addEventListener("loadedmetadata", go, { once: true });
  } else {
    go();
  }
}

tabs.forEach(btn => {
  btn.onclick = () => {
    tabs.forEach(t => t.classList.remove("active"));
    panels.forEach(p => p.classList.add("hidden"));
    btn.classList.add("active");
    document.getElementById("tab-" + btn.dataset.tab).classList.remove("hidden");

    if (btn.dataset.tab === "music" && !musicStarted) {
      musicStarted = true;
      playTrack(tracks[0], true);
    }
  };
});

audio.addEventListener("play", () => eq.classList.add("playing"));
audio.addEventListener("pause", () => eq.classList.remove("playing"));
audio.addEventListener("ended", () => eq.classList.remove("playing"));

tracks.forEach(btn => {
  btn.onclick = () => playTrack(btn, false);
});

const giftNotes = {
  1: "gift 01: thank you for making me laugh with your dumb jokes that somehow make me laugh badly. thank you for always being with me even though we are far apart. thank you for having it to be you.",
  2: "gift 02: i love the way we behave during a call, the way we get excited over silly things of each other, and how we talk about everything.",
  3: "gift 03: it's very comforting to know that i have you in my life. i hope we get married and move to germany together and have a family and a dog and a cat and a house and idk what else but i js wanna be with you",
  4: "gift 04: you're the bestestsetsetstest girlfriend ever. i love you so much and i hope you have a merry christmas and a happy new year."
};

const gifts = document.querySelectorAll(".gift");
const note = document.getElementById("note");
const count = document.getElementById("count");
const barFill = document.getElementById("bar-fill");
const done = document.getElementById("done");

const opened = new Set(JSON.parse(localStorage.getItem("gifts") || "[]"));
let boomed = opened.size === 4;

function updateGifts() {
  count.textContent = opened.size;
  barFill.style.width = `${(opened.size / 4) * 100}%`;
  gifts.forEach(g => g.classList.toggle("opened", opened.has(g.dataset.id)));
  done.classList.toggle("hidden", opened.size < 4);
}
updateGifts();

gifts.forEach(btn => {
  btn.onclick = () => {
    const id = btn.dataset.id;
    note.textContent = giftNotes[id];
    note.classList.remove("hidden");
    opened.add(id);
    localStorage.setItem("gifts", JSON.stringify([...opened]));
    updateGifts();
    if (opened.size === 4 && !boomed) {
      boomed = true;
      burst();
    }
  };
});

document.getElementById("reset").onclick = () => {
  opened.clear();
  boomed = false;
  localStorage.removeItem("gifts");
  note.classList.add("hidden");
  updateGifts();
};

const photos = [...document.querySelectorAll(".photo")];
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbCap = document.getElementById("lb-cap");
let idx = 0;

function showPhoto(i) {
  idx = (i + photos.length) % photos.length;
  const card = photos[idx];
  const img = card.querySelector("img");
  lbImg.innerHTML = img ? `<img src="${img.src}" alt="">` : card.dataset.label;
  lbCap.textContent = card.dataset.caption;
  lb.classList.remove("hidden");
}

photos.forEach((card, i) => card.onclick = () => showPhoto(i));
document.getElementById("prev").onclick = () => showPhoto(idx - 1);
document.getElementById("next").onclick = () => showPhoto(idx + 1);
document.getElementById("close").onclick = () => lb.classList.add("hidden");
lb.onclick = e => { if (e.target === lb) lb.classList.add("hidden"); };

addEventListener("keydown", e => {
  if (lb.classList.contains("hidden")) return;
  if (e.key === "Escape") lb.classList.add("hidden");
  if (e.key === "ArrowLeft") showPhoto(idx - 1);
  if (e.key === "ArrowRight") showPhoto(idx + 1);
});

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const snowBtn = document.getElementById("snow-btn");

let w, h, stars, flakes;
let confetti = [];
let snow = true;
let wind = 0;
let windTo = 0;

function resize() {
  w = canvas.width = innerWidth;
  h = canvas.height = innerHeight;
  stars = Array.from({ length: 55 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h * 0.65,
    r: Math.random() * 1.2 + 0.3,
    p: Math.random() * Math.PI * 2
  }));
  flakes = Array.from({ length: 85 }, () => {
    const d = Math.random();
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: d * 2 + 0.6,
      s: d * 0.8 + 0.25,
      dx: (Math.random() - 0.5) * 0.35,
      a: d * 0.55 + 0.25
    };
  });
}

function burst() {
  const colors = ["#ffe296", "#ffa8c0", "#a8e4ff", "#ffffff"];
  for (let i = 0; i < 65; i++) {
    confetti.push({
      x: w / 2,
      y: h / 2,
      vx: (Math.random() - 0.5) * 8,
      vy: Math.random() * -8 - 2,
      r: Math.random() * 3 + 1.5,
      c: colors[i % colors.length],
      life: 1
    });
  }
}

addEventListener("mousemove", e => {
  windTo = (e.clientX / innerWidth - 0.5) * 1.3;
});

function loop(t) {
  ctx.clearRect(0, 0, w, h);
  wind += (windTo - wind) * 0.03;

  for (const s of stars) {
    const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.002 + s.p));
    ctx.fillStyle = `rgba(255, 248, 225, ${a})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (snow) {
    for (const f of flakes) {
      ctx.fillStyle = `rgba(255, 255, 255, ${f.a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      f.y += f.s;
      f.x += f.dx + wind * (f.r * 0.35);
      if (f.y > h) { f.y = -6; f.x = Math.random() * w; }
      if (f.x > w + 6) f.x = -6;
      if (f.x < -6) f.x = w + 6;
    }
  }

  for (let i = confetti.length - 1; i >= 0; i--) {
    const c = confetti[i];
    ctx.globalAlpha = Math.max(0, c.life);
    ctx.fillStyle = c.c;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
    c.x += c.vx;
    c.y += c.vy;
    c.vy += 0.18;
    c.life -= 0.015;
    if (c.life <= 0) confetti.splice(i, 1);
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(loop);
}

snowBtn.onclick = () => {
  snow = !snow;
  snowBtn.textContent = snow ? "snow: on" : "snow: off";
};

addEventListener("resize", resize);
resize();
requestAnimationFrame(loop);