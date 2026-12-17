/* Sprouts and Lands — "Seed Catcher" mini demo (canvas) */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const cv = $("#gCanvas"); if (!cv) return;
  const ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height, GROUND = H - 40;
  const ov = $("#gOverlay"), startBtn = $("#gStart"), pauseBtn = $("#gPause");
  const elScore = $("#gScore"), elTime = $("#gTime"), elLives = $("#gLives"), elBest = $("#gBest");
  const CHARS = [["lily", "Lily"], ["bob", "Bob"], ["bat", "Bat"], ["honey", "Honey"], ["twinkle", "Twinkle"]];
  const load = src => { const i = new Image(); i.src = src; return i; };
  const bg = load("assets/img/env1.webp");
  const ITEMS = {
    seed: { img: load("assets/icons/seeds.webp"), pts: 1, w: 7 },
    water: { img: load("assets/icons/water.webp"), pts: 1, w: 4 },
    sun: { img: load("assets/icons/sunseed.webp"), pts: 3, w: 3 },
    rainbow: { img: load("assets/icons/rainbow.webp"), pts: 5, w: 1 },
    log: { img: load("assets/icons/log.webp"), pts: 0, w: 3, bad: true }
  };
  const bag = Object.entries(ITEMS).flatMap(([k, v]) => Array(v.w).fill(k));
  const sprites = {};
  CHARS.forEach(([id]) => sprites[id] = ["front", "side", "walk"].reduce((o, p) => (o[p] = load(`assets/chars/${id}-${p}.webp`), o), {}));

  let best = +(localStorage.getItem("snl.best") || 0); elBest.textContent = best;
  let charId = "honey", state = "menu", score, time, lives, items, floats, px, vx, targetX, frame, frameT, spawnT, last, combo, shake, keys = {};

  // character chooser
  const box = $("#gChars");
  CHARS.forEach(([id, name]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "gchar" + (id === charId ? " is-on" : ""); b.title = name;
    b.innerHTML = `<img src="assets/chars/${id}-front.webp" alt=""><span>${name}</span>`;
    b.addEventListener("click", () => { charId = id; box.querySelectorAll(".gchar").forEach(x => x.classList.toggle("is-on", x === b)); drawIdle(); });
    box.append(b);
  });
  document.addEventListener("snl:char", e => { if (state === "menu") { charId = e.detail; box.querySelectorAll(".gchar").forEach((x, i) => x.classList.toggle("is-on", CHARS[i][0] === charId)); } });

  function reset() {
    score = 0; time = 45; lives = 3; items = []; floats = []; px = W / 2; vx = 0; targetX = null; frame = 0; frameT = 0; spawnT = 0; combo = 0; shake = 0;
    hud();
  }
  function hud() {
    elScore.textContent = score; elTime.textContent = Math.ceil(time);
    elLives.textContent = "♥".repeat(lives) + "♡".repeat(3 - lives);
  }
  function start() {
    reset(); state = "play"; document.body.classList.add("gaming"); ov.hidden = true; pauseBtn.hidden = false; pauseBtn.textContent = "❚❚";
    last = performance.now(); requestAnimationFrame(loop);
    cv.focus({ preventScroll: true });
  }
  function end() {
    state = "over"; document.body.classList.remove("gaming"); pauseBtn.hidden = true;
    const nb = score > best; if (nb) { best = score; try { localStorage.setItem("snl.best", best); } catch {} elBest.textContent = best; }
    $("#gTitle").textContent = nb ? `New best: ${score}! 🌈` : `Garden complete: ${score} points`;
    $("#gMsg").textContent = score >= 60 ? "Master gardener! The meadow is glowing." : score >= 30 ? "Lovely harvest! Can you beat it?" : "Every sprout counts. Try again!";
    startBtn.textContent = "↻ Play again"; ov.hidden = false;
    if (nb && window.snlSpawn) { const r = cv.getBoundingClientRect(); window.snlSpawn(r.left + r.width / 2, r.top + r.height / 2, 40, { speed: 7, img: true, size: 3, g: .15, decay: .01 }); }
  }
  function togglePause() {
    if (state === "play") { state = "paused"; document.body.classList.remove("gaming"); pauseBtn.textContent = "▶"; $("#gTitle").textContent = "Paused"; $("#gMsg").textContent = "Take a breather."; startBtn.textContent = "▶ Resume"; ov.hidden = false; }
    else if (state === "paused") { state = "play"; document.body.classList.add("gaming"); ov.hidden = true; pauseBtn.textContent = "❚❚"; last = performance.now(); requestAnimationFrame(loop); }
  }
  startBtn.addEventListener("click", () => state === "paused" ? togglePause() : start());
  pauseBtn.addEventListener("click", togglePause);

  // input
  const toX = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
  cv.addEventListener("pointermove", e => { if (state === "play") targetX = toX(e); });
  cv.addEventListener("pointerdown", e => { if (state === "play") { targetX = toX(e); cv.setPointerCapture(e.pointerId); } });
  cv.style.touchAction = "none";
  cv.tabIndex = 0;
  addEventListener("keydown", e => {
    if (state !== "play" && state !== "paused") return;
    if (["ArrowLeft", "ArrowRight", "a", "d"].includes(e.key)) { keys[e.key] = true; targetX = null; e.preventDefault(); }
    if (e.key === "p" || e.key === "Escape") togglePause();
  });
  addEventListener("keyup", e => { keys[e.key] = false; });
  // auto-pause when scrolled away
  new IntersectionObserver(([en]) => { if (!en.isIntersecting && state === "play") togglePause(); }, { threshold: .2 }).observe(cv);

  function spawn() {
    const k = bag[(Math.random() * bag.length) | 0];
    const diff = 1 + (45 - time) / 30;
    items.push({ k, x: 40 + Math.random() * (W - 80), y: -50, vy: (120 + Math.random() * 90) * diff, r: 0, vr: (Math.random() - .5) * 3, wob: Math.random() * 6 });
  }

  function loop(now) {
    if (state !== "play") return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    time -= dt; if (time <= 0) { time = 0; hud(); draw(); return end(); }
    // movement
    const speed = 560;
    if (keys.ArrowLeft || keys.a) vx = -speed; else if (keys.ArrowRight || keys.d) vx = speed;
    else if (targetX != null) vx = Math.max(-speed, Math.min(speed, (targetX - px) * 9)); else vx *= .8;
    px = Math.max(50, Math.min(W - 50, px + vx * dt));
    frameT += dt; if (frameT > .14) { frameT = 0; frame ^= 1; }
    // spawn
    spawnT -= dt; if (spawnT <= 0) { spawn(); spawnT = Math.max(.32, .8 - (45 - time) * .011); }
    // items
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i]; it.y += it.vy * dt; it.r += it.vr * dt; it.wob += dt * 3;
      const ix = it.x + Math.sin(it.wob) * 10;
      if (it.y > GROUND - 96 && it.y < GROUND - 10 && Math.abs(ix - px) < 62) {
        items.splice(i, 1);
        const def = ITEMS[it.k];
        if (def.bad) { lives--; combo = 0; shake = .3; floats.push({ x: ix, y: it.y, t: "-♥", c: "#c0504d", life: 1 }); if (lives <= 0) { hud(); draw(); return end(); } }
        else { combo++; const bonus = combo >= 5 ? 1 : 0; score += def.pts + bonus; floats.push({ x: ix, y: it.y, t: `+${def.pts + bonus}${combo >= 5 ? " combo!" : ""}`, c: "#3f6b3a", life: 1 }); }
        hud(); continue;
      }
      if (it.y > H + 40) { items.splice(i, 1); if (!ITEMS[it.k].bad) combo = 0; }
    }
    floats.forEach(f => { f.y -= 60 * dt; f.life -= dt * 1.2; }); floats = floats.filter(f => f.life > 0);
    if (shake > 0) shake -= dt;
    hud(); draw(); requestAnimationFrame(loop);
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - .5) * 12, (Math.random() - .5) * 8);
    if (bg.complete) ctx.drawImage(bg, 0, 0, W, H); else { ctx.fillStyle = "#b9d58a"; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(0, 0, W, H);
    // items
    items.forEach(it => {
      const im = ITEMS[it.k].img, s = it.k === "rainbow" ? 62 : 54, x = it.x + Math.sin(it.wob) * 10;
      ctx.save(); ctx.translate(x, it.y); ctx.rotate(it.r * .3);
      if (it.k === "rainbow") { ctx.shadowColor = "#fff6a0"; ctx.shadowBlur = 22; }
      if (im.complete) ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore();
    });
    // player
    const sp = sprites[charId], moving = Math.abs(vx) > 30, im = moving ? (frame ? sp.walk : sp.side) : sp.front;
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(px, GROUND, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(px, GROUND - 58 - (moving && frame ? 5 : 0)); if (vx < -30) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    if (im.complete) ctx.drawImage(im, -60, -60, 120, 120);
    ctx.restore();
    // floats
    ctx.font = "26px Minecraft, monospace"; ctx.textAlign = "center";
    floats.forEach(f => { ctx.globalAlpha = Math.max(0, f.life); ctx.lineWidth = 5; ctx.strokeStyle = "#fbf6e6"; ctx.strokeText(f.t, f.x, f.y); ctx.fillStyle = f.c; ctx.fillText(f.t, f.x, f.y); });
    ctx.globalAlpha = 1;
    // time bar
    ctx.fillStyle = "rgba(91,58,36,.6)"; ctx.fillRect(0, H - 8, W, 8);
    ctx.fillStyle = time < 10 ? "#c0504d" : "#ecd96a"; ctx.fillRect(0, H - 8, W * (time / 45), 8);
    ctx.restore();
  }
  function drawIdle() { reset(); draw(); }
  bg.onload = drawIdle; sprites.honey.front.onload = drawIdle;
  drawIdle();
})();
