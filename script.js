/* Sprouts and Lands — promotional site logic (vanilla JS, no dependencies) */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag, props = {}, kids = []) => {
    const n = Object.assign(document.createElement(tag), props);
    kids.forEach(k => n.append(k));
    return n;
  };

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------- Data ---------- */
  const CHARS = [
    { id: "lily", name: "Lily", colour: "Pink", c: "#d9739a", role: "The Gentle Gardener",
      desc: "Lily hums to every seedling she plants and swears they grow faster for it. She's first to the garden each morning and last to leave at dusk.",
      traits: { Kindness: 95, "Green thumb": 90, Curiosity: 60, Speed: 45 },
      lines: ["Hello, sprout!", "Let's plant something pretty!", "Shh… the seedlings are napping.", "Want to see my flowers?"] },
    { id: "bob", name: "Bob", colour: "Light Blue", c: "#6fa6cf", role: "The Stream Wanderer",
      desc: "Calm and dreamy, Bob follows every stream to see where it goes. He never leaves home without his watering can and always knows where the freshest water flows.",
      traits: { Kindness: 75, "Green thumb": 65, Curiosity: 85, Speed: 55 },
      lines: ["Splish splash!", "The stream goes that way…", "Need some water?", "So peaceful here."] },
    { id: "bat", name: "Bat", colour: "Black", c: "#3a3546", role: "The Twilight Explorer",
      desc: "A little shy by day, Bat comes alive when the stars come out. Lantern in paw, Bat leads the way to glowing mushrooms and secret night-blooming flowers.",
      traits: { Kindness: 70, "Green thumb": 55, Curiosity: 95, Speed: 80 },
      lines: ["…oh! Hi there.", "The stars are out!", "I found a glowing mushroom.", "Follow my lantern."] },
    { id: "honey", name: "Honey", colour: "Yellow", c: "#d6a63a", role: "The Sunny Helper",
      desc: "Honey is pure sunshine: bouncy, cheerful and always ready to help. Honey's favourite thing is harvesting Sun Sprouts and sharing them with everyone.",
      traits: { Kindness: 85, "Green thumb": 75, Curiosity: 65, Speed: 95 },
      lines: ["Good morning, sunshine!", "Harvest time!", "Race you to the hill!", "Yay, you're here!"] },
    { id: "twinkle", name: "Twinkle", colour: "Rainbow", c: "linear-gradient(90deg,#e2645a,#e8b04a,#8cc05a,#5aa8d8,#8a6ad0)", role: "The Spark of Magic",
      desc: "Nobody knows where Twinkle came from, but rainbow sprouts bloom wherever Twinkle walks. Twinkle is a little mysterious, very sparkly and loves a good surprise.",
      traits: { Kindness: 80, "Green thumb": 85, Curiosity: 90, Speed: 70 },
      lines: ["✨ Sparkle! ✨", "Magic is everywhere!", "Did you see that rainbow?", "Let's make the meadow glow!"] }
  ];
  const img = (id, pose) => `assets/chars/${id}-${pose}.webp`;
  // preload character frames
  CHARS.forEach(c => ["front", "side", "walk"].forEach(p => { new Image().src = img(c.id, p); }));

  /* ---------- Nav ---------- */
  const nav = $("#nav"), toggle = $("#navToggle"), links = $("#navLinks");
  const onScroll = () => nav.classList.toggle("is-solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", open);
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("open", open);
  });
  $$("a", links).forEach(a => a.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false"); links.classList.remove("open");
  }));
  // active section highlight
  const navMap = new Map($$('a[href^="#"]:not(.btn)', links).map(a => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { navMap.forEach(a => a.classList.remove("is-active")); navMap.get(e.target.id)?.classList.add("is-active"); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  navMap.forEach((_, id) => { const s = document.getElementById(id); s && spy.observe(s); });

  /* ---------- Reveal on scroll ---------- */
  const rev = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); rev.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach(n => rev.observe(n));

  /* ---------- Hero slideshow ---------- */
  const slides = $$(".hero__slides img"), dots = $("#heroDots");
  let slide = 0, slideT;
  slides.forEach((s, i) => {
    const b = el("button", { type: "button", ariaLabel: `Artwork ${i + 1}` });
    b.setAttribute("role", "tab");
    b.addEventListener("click", () => { showSlide(i); restartSlides(); });
    dots.append(b);
  });
  function showSlide(i) {
    slide = (i + slides.length) % slides.length;
    const s = slides[slide];
    if (s.dataset.src) { s.src = s.dataset.src; delete s.dataset.src; }
    slides.forEach((x, j) => x.classList.toggle("is-on", j === slide));
    $$("button", dots).forEach((d, j) => { d.classList.toggle("is-on", j === slide); d.setAttribute("aria-selected", j === slide); });
  }
  function restartSlides() { clearInterval(slideT); if (!reduceMotion) slideT = setInterval(() => showSlide(slide + 1), 6500); }
  showSlide(0); restartSlides();
  // lazy-preload remaining hero art after load
  addEventListener("load", () => setTimeout(() => slides.forEach(s => { if (s.dataset.src) { s.src = s.dataset.src; delete s.dataset.src; } }), 1200));

  /* ---------- Hero parade: walking companions ---------- */
  const parade = $("#parade");
  const walkers = CHARS.map((c, i) => {
    const say = el("span", { className: "say" });
    const im = el("img", { src: img(c.id, "walk"), alt: "", width: 96, height: 96, draggable: false });
    const b = el("button", { className: "walker", type: "button", ariaLabel: `${c.name}: tap to make ${c.name} hop` }, [say, im]);
    parade.append(b);
    const w = { c, b, im, say, x: 60 + i * 130, dir: i % 2 ? -1 : 1, speed: 38 + i * 7, frame: 0, pause: 0 };
    b.addEventListener("click", () => {
      b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
      say.textContent = c.lines[Math.floor(Math.random() * c.lines.length)];
      b.classList.add("talk"); w.pause = 1.4;
      clearTimeout(w.t); w.t = setTimeout(() => b.classList.remove("talk"), 1600);
    });
    return w;
  });
  let last = performance.now(), frameAcc = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const W = parade.clientWidth, size = walkers[0].b.offsetWidth;
    frameAcc += dt;
    const step = frameAcc > 0.22; if (step) frameAcc = 0;
    walkers.forEach(w => {
      if (w.pause > 0) { w.pause -= dt; w.im.src = img(w.c.id, "front"); }
      else {
        w.x += w.dir * w.speed * dt;
        if (w.x > W - size) { w.x = W - size; w.dir = -1; }
        if (w.x < 0) { w.x = 0; w.dir = 1; }
        if (Math.random() < 0.002) w.dir *= -1;
        if (step) { w.frame ^= 1; w.im.src = img(w.c.id, w.frame ? "walk" : "side"); }
      }
      w.b.style.transform = `translateX(${w.x}px) scaleX(${w.pause > 0 ? 1 : w.dir})`;
      w.say.style.transform = `scaleX(${w.pause > 0 ? 1 : w.dir})`;
    });
    requestAnimationFrame(tick);
  }
  if (!reduceMotion) requestAnimationFrame(tick);
  else walkers.forEach(w => { w.im.src = img(w.c.id, "front"); w.b.style.transform = `translateX(${w.x}px)`; });

  /* ---------- Character showcase ---------- */
  const picker = $("#charPicker"), stage = $("#stage"), stageImg = $("#stageImg"), stageChar = $("#stageChar");
  const bubble = $("#bubble"), hearts = $("#hearts"), scene = $(".stage__scene");
  let cur = CHARS[0], pose = "front", anim = null, bubbleT;
  CHARS.forEach((c, i) => {
    const b = el("button", { className: "pick", type: "button", id: `pick-${c.id}` }, [
      el("img", { src: img(c.id, "front"), alt: "", width: 72, height: 72 }),
      el("span", { textContent: c.name })
    ]);
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `${c.name}, the ${c.colour} companion`);
    b.addEventListener("click", () => selectChar(i));
    b.addEventListener("mouseenter", () => { b.querySelector("img").src = img(c.id, "walk"); });
    b.addEventListener("mouseleave", () => { b.querySelector("img").src = img(c.id, "front"); });
    picker.append(b);
  });
  // keyboard arrows on picker
  picker.addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const i = CHARS.indexOf(cur) + (e.key === "ArrowRight" ? 1 : -1);
    selectChar((i + CHARS.length) % CHARS.length); $(`#pick-${cur.id}`).focus();
  });
  function setPose(p, fx = true) {
    pose = p;
    stageImg.src = img(cur.id, p);
    stageImg.alt = `${cur.name}, ${p} view`;
    $$(".pose[data-pose]:not(.pose--play)").forEach(b => b.classList.toggle("is-on", b.dataset.pose === p));
    if (fx) { stageChar.classList.remove("swap"); void stageChar.offsetWidth; stageChar.classList.add("swap"); }
  }
  function say(text) {
    bubble.textContent = text; bubble.classList.add("show");
    clearTimeout(bubbleT); bubbleT = setTimeout(() => bubble.classList.remove("show"), 2200);
  }
  function selectChar(i) {
    cur = CHARS[i];
    $$(".pick").forEach((b, j) => { b.classList.toggle("is-on", j === i); b.setAttribute("aria-selected", j === i); });
    $("#charName").textContent = cur.name;
    $("#charRole").textContent = cur.role;
    $("#charDesc").textContent = cur.desc;
    const col = $("#charColour"); col.textContent = cur.colour; col.style.setProperty("--c", cur.c);
    const tr = $("#charTraits"); tr.innerHTML = "";
    Object.entries(cur.traits).forEach(([k, v]) => {
      const bar = el("span"); tr.append(el("dt", { textContent: k }), el("dd", { title: `${v}/100` }, [bar]));
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = v + "%"; }));
    });
    setPose(anim ? "walk" : "front");
    say(cur.lines[0]);
    document.dispatchEvent(new CustomEvent("snl:char", { detail: cur.id }));
  }
  $$(".pose[data-pose]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.pose === "anim") return toggleAnim();
    if (anim) toggleAnim();
    setPose(b.dataset.pose);
  }));
  function toggleAnim() {
    const btn = $(".pose--play");
    if (anim) {
      clearInterval(anim); anim = null;
      stage.classList.remove("walking"); scene.classList.remove("walking-bg");
      btn.setAttribute("aria-pressed", "false"); btn.textContent = "▶ Animate";
      setPose("front");
    } else {
      let f = 0;
      stage.classList.add("walking"); if (!reduceMotion) scene.classList.add("walking-bg");
      btn.setAttribute("aria-pressed", "true"); btn.textContent = "❚❚ Stop";
      $$(".pose:not(.pose--play)").forEach(b => b.classList.remove("is-on"));
      anim = setInterval(() => { f ^= 1; stageImg.src = img(cur.id, f ? "walk" : "side"); }, 300);
      say(`${cur.name} is off on an adventure!`);
    }
  }
  stageChar.addEventListener("click", e => {
    stageChar.classList.remove("jump", "swap"); void stageChar.offsetWidth; stageChar.classList.add("jump");
    say(cur.lines[Math.floor(Math.random() * cur.lines.length)]);
    const r = scene.getBoundingClientRect();
    const cx = (e.clientX || r.left + r.width / 2) - r.left, cy = (e.clientY || r.top + r.height * .6) - r.top;
    for (let k = 0; k < 6; k++) {
      const h = el("img", { className: "heart", src: k % 2 ? "assets/icons/star.webp" : "assets/icons/sprout.webp", alt: "" });
      h.style.left = cx - 15 + "px"; h.style.top = cy - 15 + "px";
      h.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      h.style.animationDelay = k * 60 + "ms";
      h.style.borderRadius = "6px";
      hearts.append(h); setTimeout(() => h.remove(), 1500);
    }
  });
  // tilt toward the mouse
  scene.addEventListener("pointermove", e => {
    if (anim || e.pointerType !== "mouse") return;
    const r = scene.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - .5;
    stageChar.style.transform = `translateX(${dx * 30}px) rotate(${dx * 8}deg)`;
    if (Math.abs(dx) > .28 && pose !== "side") setPose("side", false);
    stageImg.style.scale = dx < -.28 ? "-1 1" : "1 1";
    if (Math.abs(dx) <= .28 && pose === "side") setPose("front", false);
  });
  scene.addEventListener("pointerleave", () => { stageChar.style.transform = ""; stageImg.style.scale = ""; if (!anim) setPose("front", false); });
  selectChar(0);
  bubble.classList.remove("show");

  /* ---------- Mini garden (Grow & Nurture) ---------- */
  const garden = $("#miniGarden");
  const STAGES = [null, "assets/icons/seeds.webp", "assets/icons/sprout.webp", "assets/icons/rainbow.webp"];
  const LABEL = ["Empty plot: tap to plant", "Seed planted: tap to water", "Sprouting: tap to water again", "Fully grown! Tap to harvest"];
  for (let i = 0; i < 6; i++) {
    const im = el("img", { alt: "" });
    const p = el("button", { className: "plot", type: "button", ariaLabel: LABEL[0] }, [im]);
    p.dataset.stage = 0;
    p.addEventListener("click", () => {
      let s = (+p.dataset.stage + 1) % 4;
      p.dataset.stage = s;
      p.classList.toggle("wet", s === 2 || s === 3);
      if (s) im.src = STAGES[s];
      p.setAttribute("aria-label", LABEL[s]);
      if (s === 0) toast("Harvested! 🌱 +1 Rainbow Sprout");
      if (s === 3 && $$(".plot", garden).every(x => x.dataset.stage === "3")) toast("Your whole garden is blooming! 🌈");
    });
    garden.append(p);
  }

  /* ---------- Environments ---------- */
  const WORLDS = [
    { name: "Whispering Meadow", time: "☀ Bright morning", desc: "Rolling green hills, a lazy stream and the ancient Old Oak. This is where every adventure begins and the first seeds are sown." },
    { name: "Lantern Grove", time: "☾ Twilight", desc: "A hidden garden beneath towering trees, lit by hanging lanterns and glowing mushrooms. Night-blooming sprouts grow best here." },
    { name: "Windmill Valley", time: "☀ Golden afternoon", desc: "Terraced fields, a creaky windmill and a cozy barn. Grow crops, build your little farm and watch the valley come alive." },
    { name: "Willow Lake", time: "✦ Starry dusk", desc: "A tranquil lake framed by a weeping willow and a misty waterfall. Paddle out from the dock and watch fireflies dance on the water." }
  ];
  const worldImg = $("#worldImg"), worldCard = $(".world__card"), thumbs = $("#worldThumbs"), worldBox = $(".world");
  let world = 0, worldT;
  WORLDS.forEach((w, i) => {
    const b = el("button", { className: "thumb", type: "button", ariaLabel: `Show ${w.name}` }, [
      el("img", { src: `assets/img/env${i + 1}-sm.webp`, alt: "", loading: "lazy" }),
      el("span", { textContent: w.name }), el("i", { className: "bar" })
    ]);
    b.setAttribute("role", "tab");
    b.addEventListener("click", () => { showWorld(i); });
    thumbs.append(b);
  });
  function showWorld(i, instant) {
    world = (i + WORLDS.length) % WORLDS.length;
    const w = WORLDS[world];
    $$(".thumb", thumbs).forEach((t, j) => {
      t.classList.remove("is-on"); t.setAttribute("aria-selected", j === world);
      if (j === world) { void t.offsetWidth; t.classList.add("is-on"); }
    });
    const apply = () => {
      worldImg.src = `assets/img/env${world + 1}.webp`;
      worldImg.alt = `${w.name}: ${w.desc}`;
      $("#worldNum").textContent = `REGION 0${world + 1}`;
      $("#worldName").textContent = w.name;
      $("#worldDesc").textContent = w.desc;
      $("#worldTime").textContent = w.time;
      worldImg.classList.remove("fade"); worldCard.classList.remove("fade");
    };
    if (instant) return apply();
    worldImg.classList.add("fade"); worldCard.classList.add("fade");
    setTimeout(apply, 350);
    restartWorlds();
  }
  function restartWorlds() { clearInterval(worldT); if (!reduceMotion) worldT = setInterval(() => { if (!worldBox.classList.contains("paused")) showWorld(world + 1); }, 7000); }
  $("#worldPrev").addEventListener("click", () => showWorld(world - 1));
  $("#worldNext").addEventListener("click", () => showWorld(world + 1));
  worldBox.addEventListener("mouseenter", () => worldBox.classList.add("paused"));
  worldBox.addEventListener("mouseleave", () => worldBox.classList.remove("paused"));
  swipe($("#worldView"), d => showWorld(world + d));
  showWorld(0, true);
  // start auto-advance only when visible
  new IntersectionObserver(([e]) => { if (e.isIntersecting) restartWorlds(); else clearInterval(worldT); }, { threshold: .3 }).observe(worldBox);

  /* ---------- Gameplay carousel + lightbox ---------- */
  const SHOTS = [
    "Tend your first garden plots and complete cozy quests",
    "Choose seeds and plant Sun Sprouts with Honey",
    "Join the Twilight Gathering event under the great tree",
    "Build and decorate your farm in Windmill Valley"
  ];
  const track = $("#carTrack"), cdots = $("#carDots");
  let shot = 0;
  const shotEls = SHOTS.map((cap, i) => {
    const b = el("button", { className: "shot", type: "button", ariaLabel: `Screenshot ${i + 1}: ${cap}. Open full size` }, [
      el("img", { src: `assets/img/play${i + 1}-sm.webp`, alt: cap, loading: "lazy", width: 360, height: 640 }),
      el("span", { className: "zoom", textContent: "⤢ Zoom" })
    ]);
    b.addEventListener("click", () => { if (i === shot) openLB(i); else showShot(i); });
    track.append(b);
    const d = el("button", { type: "button", ariaLabel: `Go to screenshot ${i + 1}` });
    d.addEventListener("click", () => showShot(i));
    cdots.append(d);
    return b;
  });
  function showShot(i) {
    shot = (i + SHOTS.length) % SHOTS.length;
    const wide = innerWidth > 600, gap = wide ? 230 : 120;
    shotEls.forEach((s, j) => {
      let off = j - shot;
      if (off > SHOTS.length / 2) off -= SHOTS.length;
      if (off < -SHOTS.length / 2) off += SHOTS.length;
      const a = Math.abs(off);
      s.style.transform = `translateX(${off * gap}px) translateZ(${-a * 160}px) rotateY(${-off * 22}deg)`;
      s.style.zIndex = 10 - a;
      s.style.opacity = a > 1 ? 0 : a ? .75 : 1;
      s.style.filter = a ? "brightness(.8) saturate(.8)" : "none";
      s.style.pointerEvents = a > 1 ? "none" : "auto";
      s.classList.toggle("is-center", a === 0);
      s.tabIndex = a > 1 ? -1 : 0;
    });
    $$("button", cdots).forEach((d, j) => d.classList.toggle("is-on", j === shot));
  }
  $("#carPrev").addEventListener("click", () => showShot(shot - 1));
  $("#carNext").addEventListener("click", () => showShot(shot + 1));
  swipe(track, d => showShot(shot + d));
  addEventListener("resize", () => showShot(shot));
  showShot(0);

  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let lbIdx = 0, lastFocus;
  function openLB(i) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; setLB(i); $("#lbClose").focus(); }
  function setLB(i) {
    lbIdx = (i + SHOTS.length) % SHOTS.length;
    lbImg.src = `assets/img/play${lbIdx + 1}.webp`;
    lbImg.alt = SHOTS[lbIdx];
    lbCap.textContent = `${lbIdx + 1} / ${SHOTS.length} · ${SHOTS[lbIdx]}`;
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    showShot(lbIdx);
  }
  function closeLB() { lb.hidden = true; document.body.style.overflow = ""; lastFocus?.focus(); }
  $("#lbClose").addEventListener("click", closeLB);
  $("#lbPrev").addEventListener("click", () => setLB(lbIdx - 1));
  $("#lbNext").addEventListener("click", () => setLB(lbIdx + 1));
  lb.addEventListener("click", e => { if (e.target === lb || e.target.tagName === "FIGURE") closeLB(); });
  swipe(lb, d => setLB(lbIdx + d));
  addEventListener("keydown", e => {
    if (!lb.hidden) {
      if (e.key === "Escape") closeLB();
      if (e.key === "ArrowLeft") setLB(lbIdx - 1);
      if (e.key === "ArrowRight") setLB(lbIdx + 1);
      if (e.key === "Tab") { // trap focus
        const f = [$("#lbClose"), $("#lbPrev"), $("#lbNext")];
        const i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    const g = $("#gallery").getBoundingClientRect();
    if (g.top < innerHeight * .6 && g.bottom > innerHeight * .4 && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      if (e.key === "ArrowLeft") showShot(shot - 1);
      if (e.key === "ArrowRight") showShot(shot + 1);
    }
  });

  function swipe(node, cb) {
    let x0 = null, y0 = 0;
    node.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    node.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) cb(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }

  /* ---------- Countdown ---------- */
  const RELEASE = Date.UTC(2027, 1, 24, 10, 0, 0); // 24 Feb 2027, 3:30 PM IST (UTC+5:30)
  const pad = n => String(n).padStart(2, "0");
  function countdown() {
    let ms = RELEASE - Date.now();
    if (ms <= 0) { $("#countdown").innerHTML = '<div style="width:auto;padding:16px 26px"><b>OUT NOW!</b><span>Free on Steam &amp; Epic Games Store</span></div>'; return; }
    const d = Math.floor(ms / 864e5); ms -= d * 864e5;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4); ms -= m * 6e4;
    $("#cdD").textContent = pad(d); $("#cdH").textContent = pad(h); $("#cdM").textContent = pad(m); $("#cdS").textContent = pad(Math.floor(ms / 1000));
    setTimeout(countdown, 1000 - (Date.now() % 1000));
  }
  countdown();

  /* ---------- Pre-booking ---------- */
  const KEY = "sproutsAndLands.bookings.v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = db => localStorage.setItem(KEY, JSON.stringify(db));
  const storageOK = (() => { try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); return true; } catch { return false; } })();

  const form = $("#bookForm"), fName = $("#fName"), fEmail = $("#fEmail"), fConfirm = $("#fConfirm");
  const NAME_RE = /^[\p{L}][\p{L}\p{M}' .-]*[\p{L}.]$/u;
  const EMAIL_RE = /^(?!.*\.\.)[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

  function setErr(input, errEl, msg) {
    const f = input.closest(".field");
    errEl.textContent = msg || "";
    f.classList.toggle("invalid", !!msg);
    if (input.setAttribute) input.setAttribute("aria-invalid", !!msg);
    if (msg) { f.style.animation = "none"; void f.offsetWidth; f.style.animation = ""; }
    return !msg;
  }
  const checks = {
    name: () => {
      const v = fName.value.trim().replace(/\s+/g, " ");
      return setErr(fName, $("#errName"), !v ? "Please enter your full name." : v.length < 2 ? "Name must be at least 2 characters." : !NAME_RE.test(v) ? "Please use letters only (spaces, hyphens and apostrophes are fine)." : "");
    },
    email: () => {
      const v = fEmail.value.trim();
      return setErr(fEmail, $("#errEmail"), !v ? "Please enter your email address." : !EMAIL_RE.test(v) ? "Please enter a valid email, like name@example.com." : "");
    },
    plat: () => {
      const v = form.platform.value;
      return setErr($(".plats"), $("#errPlat"), v ? "" : "Please choose Steam or Epic Games Store.");
    },
    confirm: () => setErr(fConfirm, $("#errConfirm"), fConfirm.checked ? "" : "Please tick the box to confirm your pre-booking.")
  };
  fName.addEventListener("blur", () => fName.value && checks.name());
  fEmail.addEventListener("blur", () => fEmail.value && checks.email());
  fName.addEventListener("input", () => fName.closest(".field").classList.contains("invalid") && checks.name());
  fEmail.addEventListener("input", () => fEmail.closest(".field").classList.contains("invalid") && checks.email());
  $$('input[name="platform"]').forEach(r => r.addEventListener("change", checks.plat));
  fConfirm.addEventListener("change", checks.confirm);

  function newId(db) {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
    let id;
    do {
      const r = new Uint32Array(6); crypto.getRandomValues(r);
      id = "SNL-" + [...r].map(n => A[n % A.length]).join("");
    } while (db[id]);
    return id;
  }
  const fmtDate = iso => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  function renderDetails(dl, b) {
    dl.innerHTML = "";
    [["Booking ID", b.id], ["Full name", b.name], ["Email", b.email], ["Platform", b.platform], ["Game", "Sprouts and Lands (Free)"],
     ["Release", "24 February 2027, 3:30 PM IST"], ["Booked on", fmtDate(b.createdAt)], ["Status", "✅ Confirmed"]]
      .forEach(([k, v]) => dl.append(el("dt", { textContent: k }), el("dd", { textContent: v })));
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const ok = [checks.name(), checks.email(), checks.plat(), checks.confirm()];
    if (ok.includes(false)) {
      const firstBad = $(".field.invalid input", form); firstBad?.focus();
      toast("Please fix the highlighted fields.");
      return;
    }
    if (!storageOK) { toast("Your browser is blocking storage, so we can't save your booking."); return; }
    const db = load();
    const b = {
      id: newId(db),
      name: fName.value.trim().replace(/\s+/g, " "),
      email: fEmail.value.trim().toLowerCase(),
      platform: form.platform.value,
      createdAt: new Date().toISOString()
    };
    db[b.id] = b; save(db);
    $("#doneId").textContent = b.id;
    renderDetails($("#doneDetails"), b);
    $("#paneNew").hidden = true; $("#paneDone").hidden = false;
    form.reset();
    $("#buddy").src = img("honey", "walk");
    $(".book").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    renderRecent();
    toast(`Booked! Your ID is ${b.id}`);
    document.dispatchEvent(new CustomEvent("snl:booked"));
  });

  $("#copyId").addEventListener("click", async () => {
    const id = $("#doneId").textContent;
    try { await navigator.clipboard.writeText(id); toast("Booking ID copied!"); }
    catch { toast(`Your booking ID: ${id}`); }
  });
  $("#againBtn").addEventListener("click", () => { $("#paneDone").hidden = true; $("#paneNew").hidden = false; fName.focus(); $("#buddy").src = img("honey", "front"); });
  $("#viewBtn").addEventListener("click", () => { const id = $("#doneId").textContent; switchTab("find"); $("#fId").value = id; findBooking(id); });

  // tabs
  function switchTab(t) {
    const isNew = t === "new";
    $("#tabNew").classList.toggle("is-on", isNew); $("#tabFind").classList.toggle("is-on", !isNew);
    $("#tabNew").setAttribute("aria-selected", isNew); $("#tabFind").setAttribute("aria-selected", !isNew);
    $("#paneNew").hidden = !isNew; $("#paneDone").hidden = true; $("#paneFind").hidden = isNew;
    if (!isNew) { renderRecent(); $("#found").hidden = true; setErr($("#fId"), $("#errId"), ""); }
  }
  $("#tabNew").addEventListener("click", () => switchTab("new"));
  $("#tabFind").addEventListener("click", () => switchTab("find"));

  function findBooking(raw) {
    let id = String(raw).trim().toUpperCase().replace(/\s+/g, "");
    if (id && !id.startsWith("SNL-")) id = "SNL-" + id.replace(/^SNL/, "");
    const input = $("#fId");
    if (!raw.trim()) { setErr(input, $("#errId"), "Please enter your booking ID."); $("#found").hidden = true; return; }
    if (!/^SNL-[A-Z0-9]{6}$/.test(id)) { setErr(input, $("#errId"), "Booking IDs look like SNL-AB12CD."); $("#found").hidden = true; return; }
    const b = load()[id];
    if (!b) { setErr(input, $("#errId"), `No booking found for ${id} in this browser.`); $("#found").hidden = true; return; }
    setErr(input, $("#errId"), "");
    input.value = id;
    renderDetails($("#foundDetails"), b);
    $("#found").hidden = false;
  }
  $("#findForm").addEventListener("submit", e => { e.preventDefault(); findBooking($("#fId").value); });

  function renderRecent() {
    const list = Object.values(load()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
    const box = $("#recent"); box.innerHTML = "";
    if (!list.length) return;
    box.append(el("span", { textContent: "Bookings saved in this browser: " }));
    list.forEach(b => {
      const btn = el("button", { type: "button", textContent: b.id, title: `${b.name} · ${b.platform}` });
      btn.addEventListener("click", () => { $("#fId").value = b.id; findBooking(b.id); });
      box.append(btn);
    });
  }

  // CTA buttons with preset platform
  $$("[data-platform]").forEach(a => a.addEventListener("click", () => {
    switchTab("new");
    const r = $(`input[name="platform"][value="${a.dataset.platform}"]`); if (r) r.checked = true;
    setTimeout(() => fName.focus({ preventScroll: true }), 600);
  }));
})();
