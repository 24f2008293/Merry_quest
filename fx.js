/* Sprouts and Lands — ambient effects & extra interactions */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const icon = n => `assets/icons/${n}.webp`;

  /* ---------- Scroll progress vine ---------- */
  const vine = $("#vine"), vineBar = $("span", vine), vineTip = $("img", vine);
  let ticking = false;
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, scrollY / max) : 0;
    vineBar.style.width = p * 100 + "%";
    vineTip.style.left = `calc(${p * 100}% - 14px)`;
    vineTip.style.transform = `rotate(${Math.sin(scrollY / 60) * 18}deg)`;
    // parallax on backgrounds
    if (!reduce) $$(".hero__bg img, .release__bg img").forEach(im => {
      const r = im.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) im.style.translate = `0 ${(-r.top * 0.18).toFixed(1)}px`;
    });
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Rotating tagline word ---------- */
  const rot = $("#rot"), words = ["magic", "adventures", "friendships", "wonders", "harvests"];
  let wi = 0;
  if (rot && !reduce) setInterval(() => {
    rot.classList.add("out");
    setTimeout(() => { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove("out"); }, 350);
  }, 2600);

  /* ---------- Falling leaves in hero ---------- */
  const leaves = $("#leaves");
  if (leaves && !reduce) {
    const n = innerWidth < 600 ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const l = document.createElement("i");
      l.style.left = Math.random() * 100 + "%";
      l.style.setProperty("--d", 9 + Math.random() * 10 + "s");
      l.style.setProperty("--delay", -Math.random() * 18 + "s");
      l.style.setProperty("--sway", (Math.random() * 120 - 60) + "px");
      l.style.setProperty("--s", .6 + Math.random() * .8);
      l.className = Math.random() < .25 ? "petal" : "";
      leaves.append(l);
    }
  }

  /* ---------- Fireflies ---------- */
  $$(".fireflies").forEach(box => {
    const n = +box.dataset.count * (innerWidth < 600 ? .5 : 1);
    for (let i = 0; i < n; i++) {
      const f = document.createElement("i");
      f.style.left = Math.random() * 100 + "%";
      f.style.top = Math.random() * 100 + "%";
      f.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
      f.style.setProperty("--dy", (Math.random() * 120 - 60) + "px");
      f.style.setProperty("--t", 5 + Math.random() * 7 + "s");
      f.style.animationDelay = -Math.random() * 10 + "s";
      box.append(f);
    }
  });

  /* ---------- Hero mouse parallax ---------- */
  const hero = $(".hero");
  if (fine && !reduce) hero.addEventListener("pointermove", e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    $(".hero__logo").style.translate = `${x * -18}px ${y * -14}px`;
    $(".hero__bg").style.transform = `translate(${x * 14}px, ${y * 10}px)`;
    $(".clouds").style.transform = `translateX(${x * -30}px)`;
  });

  /* ---------- 3D tilt cards with glare ---------- */
  if (fine && !reduce) $$(".tilt").forEach(card => {
    const max = +card.dataset.tilt || 8;
    const glare = document.createElement("span"); glare.className = "glare"; card.append(glare);
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(900px) rotateX(${(.5 - py) * max}deg) rotateY(${(px - .5) * max}deg) translateY(-6px)`;
      glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,.35), transparent 55%)`;
      glare.style.opacity = 1;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; glare.style.opacity = 0; });
  });

  /* ---------- Sparkle canvas: cursor trail + click bursts ---------- */
  const cv = $("#sparkles"), ctx = cv.getContext("2d");
  const parts = [];
  const COLORS = ["#ecd96a", "#b9d58a", "#e2a1a6", "#9cc7df", "#ffffff", "#c9a7e0"];
  const imgs = ["sprout", "star", "water", "rainbow"].map(n => { const i = new Image(); i.src = icon(n); return i; });
  function size() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  size(); addEventListener("resize", size);
  function spawn(x, y, n, opts = {}) {
    for (let i = 0; i < n; i++) {
      const a = opts.angle ?? Math.random() * Math.PI * 2, sp = (opts.speed || 3) * (.4 + Math.random());
      parts.push({
        x, y, vx: Math.cos(a) * sp + (opts.vx || 0), vy: Math.sin(a) * sp - (opts.lift || 0),
        life: 1, decay: opts.decay || (.015 + Math.random() * .02), s: opts.size || (2 + Math.random() * 3),
        c: COLORS[(Math.random() * COLORS.length) | 0], g: opts.g ?? .05, img: opts.img ? imgs[(Math.random() * imgs.length) | 0] : null,
        r: Math.random() * 6, vr: (Math.random() - .5) * .2
      });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  }
  window.snlSpawn = spawn;
  let running = false;
  function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .985; p.life -= p.decay; p.r += p.vr;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.img && p.img.complete) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); const s = p.s * 6; ctx.drawImage(p.img, -s / 2, -s / 2, s, s); ctx.restore();
      } else {
        ctx.fillStyle = p.c; const s = p.s * p.life + 1;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s); // pixel sparkle
        ctx.fillRect(p.x - s * 1.5, p.y - .5, s * 3, 1);
        ctx.fillRect(p.x - .5, p.y - s * 1.5, 1, s * 3);
      }
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  if (!reduce) {
    let lastT = 0;
    if (fine) addEventListener("pointermove", e => {
      const now = performance.now();
      if (now - lastT < 40) return; lastT = now;
      spawn(e.clientX, e.clientY, 1, { speed: .6, g: .02, decay: .03, size: 2 + Math.random() * 2 });
    }, { passive: true });
    addEventListener("pointerdown", e => {
      if (e.target.closest("input, label, .game, .lightbox")) return;
      spawn(e.clientX, e.clientY, 10, { speed: 3.2, g: .08 });
    }, { passive: true });
  }

  /* ---------- Confetti on booking ---------- */
  document.addEventListener("snl:booked", () => {
    if (reduce) return;
    const r = $(".book").getBoundingClientRect();
    for (let k = 0; k < 3; k++) setTimeout(() => {
      spawn(r.left + r.width * .2, r.top + 60, 18, { speed: 7, angle: undefined, g: .18, decay: .008, img: true, size: 3 + Math.random() * 2 });
      spawn(r.left + r.width * .8, r.top + 60, 18, { speed: 7, g: .18, decay: .008, img: true, size: 3 + Math.random() * 2 });
      spawn(r.left + r.width / 2, r.top + 80, 30, { speed: 6, g: .12, decay: .012 });
    }, k * 220);
  });

  /* ---------- Button ripple ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest(".btn, .pose, .pick, .thumb");
    if (!b || reduce) return;
    const r = b.getBoundingClientRect(), rip = document.createElement("span");
    rip.className = "ripple";
    const d = Math.max(r.width, r.height);
    rip.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.append(rip); setTimeout(() => rip.remove(), 600);
  });

  /* ---------- Wavy titles: split into letters ---------- */
  $$(".title").forEach(t => {
    const text = t.textContent; t.setAttribute("aria-label", text); t.textContent = "";
    text.split(" ").forEach((w, wi, arr) => {
      const word = document.createElement("span"); word.className = "word"; word.setAttribute("aria-hidden", "true");
      [...w].forEach((ch, i) => { const s = document.createElement("span"); s.className = "ch"; s.textContent = ch; s.style.setProperty("--i", i); word.append(s); });
      t.append(word); if (wi < arr.length - 1) t.append(" ");
    });
  });

  /* ---------- Countdown flip ---------- */
  $$("#countdown b").forEach(b => {
    new MutationObserver(() => { b.classList.remove("flip"); void b.offsetWidth; b.classList.add("flip"); })
      .observe(b, { childList: true, characterData: true, subtree: true });
  });

  /* ---------- Walking buddy that follows the cursor ---------- */
  const pet = $("#pet"), petImg = $("#petImg"), petSay = $("#petSay"), petBtn = $("#petToggle");
  let petId = "bob", petX = innerWidth - 120, target = petX, petFrame = 0, petOn = localStorage.getItem("snl.pet") !== "off", idle = 0, petSayT;
  const LINES = ["Hi friend!", "Wanna explore?", "Pre-book is free!", "Ooh, sprouts!", "Wheee!", "Let's go!"];
  function setPet(on) {
    petOn = on; pet.hidden = !on; petBtn.setAttribute("aria-pressed", on);
    $("span", petBtn).textContent = on ? "Buddy on" : "Buddy off";
    try { localStorage.setItem("snl.pet", on ? "on" : "off"); } catch {}
  }
  petBtn.addEventListener("click", () => setPet(!petOn));
  setPet(petOn);
  document.addEventListener("snl:char", e => { petId = e.detail; petImg.src = `assets/chars/${petId}-front.webp`; });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") target = e.clientX - 32; }, { passive: true });
  addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") target = e.clientX - 32; }, { passive: true });
  pet.addEventListener("click", () => {
    pet.classList.remove("hop"); void pet.offsetWidth; pet.classList.add("hop");
    petSay.textContent = LINES[(Math.random() * LINES.length) | 0];
    pet.classList.add("talk"); clearTimeout(petSayT); petSayT = setTimeout(() => pet.classList.remove("talk"), 1600);
    const r = pet.getBoundingClientRect(); spawn(r.left + r.width / 2, r.top + 10, 12, { speed: 3, img: true, size: 2.5, g: .1 });
  });
  let last = performance.now(), acc = 0;
  function petLoop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (petOn && !reduce) {
      const W = innerWidth - pet.offsetWidth;
      const tgt = Math.max(0, Math.min(W, target)), d = tgt - petX;
      if (Math.abs(d) > 6) {
        petX += Math.sign(d) * Math.min(Math.abs(d), 260 * dt);
        acc += dt; if (acc > .16) { acc = 0; petFrame ^= 1; petImg.src = `assets/chars/${petId}-${petFrame ? "walk" : "side"}.webp`; }
        petImg.style.transform = `scaleX(${d < 0 ? -1 : 1})`; idle = 0;
      } else if (idle === 0) { idle = 1; petImg.src = `assets/chars/${petId}-front.webp`; petImg.style.transform = ""; }
      pet.style.transform = `translateX(${petX}px)`;
    }
    requestAnimationFrame(petLoop);
  }
  if (!reduce && fine && innerWidth > 900) requestAnimationFrame(petLoop); else pet.style.transform = `translateX(${innerWidth - 100}px)`;

  /* ---------- Magnetic primary buttons ---------- */
  if (fine && !reduce) $$(".btn--leaf").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * .15}px ${(e.clientY - r.top - r.height / 2) * .25}px`;
    });
    b.addEventListener("pointerleave", () => { b.style.translate = ""; });
  });

  /* ---------- Stagger reveal children ---------- */
  $$(".feat-grid .feat, .info-grid .info").forEach((n, i) => n.style.transitionDelay = (i % 4) * 90 + "ms");
  // clear delay after reveal so hover tilt is instant
  $$(".feat, .info").forEach(n => n.addEventListener("transitionend", () => { n.style.transitionDelay = ""; }, { once: true }));
})();
