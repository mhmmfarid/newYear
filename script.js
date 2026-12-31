// =====================================================
// 💛 INTERAKSI, GALERI POLAROID & EFEK — NEW YEAR 2027 💛
// =====================================================

(function () {
  const PIN_LENGTH = CONFIG.passcode.length;
  let enteredPin = "";
  let wrongAttempts = 0;
  let teaseCount = 0;
  let currentScreen = 1;

  // Gallery state
  let photos = [...CONFIG.photos];
  let photoIndex = 0;
  let isGridMode = false;

  // DOM References
  const heartsRow = document.getElementById("heartsRow");
  const pinError = document.getElementById("pinError");
  const keypad = document.getElementById("keypad");
  const clueText = document.getElementById("clueText");
  const btnHmm = document.getElementById("btnHmm");
  const btnYes = document.getElementById("btnYes");
  const teaseText = document.getElementById("teaseText");
  const letterCard = document.getElementById("letterCard");
  const letterFade = document.getElementById("letterFade");
  const btnReplay = document.getElementById("btnReplay");
  const ambientLayer = document.getElementById("ambientLayer");
  const burstLayer = document.getElementById("burstLayer");
  const musicBtn = document.getElementById("musicBtn");
  const musicIcon = document.getElementById("musicIcon");

  // Gallery DOM
  const polaroidDeck = document.getElementById("polaroidDeck");
  const polaroidGrid = document.getElementById("polaroidGrid");
  const photoCounter = document.getElementById("photoCounter");
  const modeToggle = document.getElementById("modeToggle");
  const deckView = document.getElementById("deckView");
  const gridView = document.getElementById("gridView");
  const prevPhoto = document.getElementById("prevPhoto");
  const nextPhoto = document.getElementById("nextPhoto");
  const shufflePhotos = document.getElementById("shufflePhotos");
  const photoOrbit = document.getElementById("photoOrbit");

  // Lightbox DOM
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxSticker = document.getElementById("lightboxSticker");
  const lightboxClose = document.getElementById("lightboxClose");

  // Populate dynamic content from CONFIG
  function hydrateContent() {
    document.querySelectorAll(".js-nickname").forEach((el) => {
      el.textContent = CONFIG.nickname;
    });
    document.querySelectorAll(".js-nickname-upper").forEach((el) => {
      el.textContent = CONFIG.nickname.toUpperCase();
    });
    document.querySelectorAll(".js-fullname").forEach((el) => {
      el.textContent = CONFIG.fullName;
    });
    document.querySelectorAll(".js-year").forEach((el) => {
      el.textContent = CONFIG.year;
    });
    clueText.textContent = CONFIG.passcodeClue;

    // Scrapbook Love Letter with embedded mini Polaroids
    document.getElementById("letterTitle").textContent = CONFIG.letterTitle;
    const letterBody = document.getElementById("letterBody");
    letterBody.innerHTML = "";
    CONFIG.letterParagraphs.forEach((item) => {
      const text = typeof item === "string" ? item : item.text;
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);

      if (typeof item === "object" && item.photo) {
        const fig = document.createElement("figure");
        fig.className = "letter-scrap-photo";
        fig.style.transform = `rotate(${item.tilt || "-1.5deg"})`;
        fig.innerHTML = `
          <img src="${item.photo}" alt="Foto Aisya" loading="lazy" />
          <figcaption>${item.caption || ""}</figcaption>
        `;
        fig.addEventListener("click", () => {
          openLightbox({
            src: item.photo,
            caption: item.caption || "",
            sticker: "💛",
            objectPos: "center center",
          });
        });
        letterBody.appendChild(fig);
      }
    });
    document.getElementById("letterSignoff").textContent = CONFIG.letterSignoff;
    document.getElementById("letterSender").textContent = CONFIG.letterSender;
  }

  // Render heart indicators matching PIN length
  function renderHearts() {
    heartsRow.innerHTML = "";
    for (let i = 0; i < PIN_LENGTH; i++) {
      const span = document.createElement("span");
      span.className = "heart-dot" + (i < enteredPin.length ? " filled" : "");
      span.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M12 20.4c-.3 0-.6-.1-.8-.3C6.2 15.8 3 12.7 3 8.9 3 6.2 5.1 4 7.8 4c1.6 0 3.1.8 4.2 2.1C13.1 4.8 14.6 4 16.2 4 18.9 4 21 6.2 21 8.9c0 3.8-3.2 6.9-8.2 11.2-.2.2-.5.3-.8.3z"/>' +
        "</svg>";
      heartsRow.appendChild(span);
    }
  }

  // Switch active screen
  function goToScreen(num) {
    const prev = document.getElementById(`screen-${currentScreen}`);
    const next = document.getElementById(`screen-${num}`);
    if (!next || prev === next) return;

    prev.classList.remove("active");
    next.classList.add("active");
    currentScreen = num;

    if ([2, 4, 5, 7, 8, 9].includes(num)) {
      spawnBurst(window.innerWidth / 2, window.innerHeight * 0.42, 22);
    }
    if (num === 6) {
      letterCard.scrollTop = 0;
      updateLetterFade();
    }
    if (num === 7) {
      renderDeck();
    }
  }

  // ==================== PASSCODE ====================
  function handleDigit(digit) {
    if (enteredPin.length >= PIN_LENGTH) return;
    pinError.classList.remove("visible");
    enteredPin += digit;
    renderHearts();
    if (enteredPin.length === PIN_LENGTH) {
      setTimeout(checkPin, 180);
    }
  }

  function handleBackspace() {
    if (!enteredPin.length) return;
    enteredPin = enteredPin.slice(0, -1);
    pinError.classList.remove("visible");
    renderHearts();
  }

  function handleClear() {
    enteredPin = "";
    pinError.classList.remove("visible");
    renderHearts();
  }

  function checkPin() {
    if (enteredPin === CONFIG.passcode) {
      spawnBurst(window.innerWidth / 2, window.innerHeight * 0.5, 32);
      setTimeout(() => goToScreen(2), 240);
    } else {
      const msg = CONFIG.wrongPinMessages[wrongAttempts % CONFIG.wrongPinMessages.length];
      wrongAttempts++;
      pinError.textContent = msg;
      pinError.classList.add("visible");
      heartsRow.classList.remove("shake");
      void heartsRow.offsetWidth;
      heartsRow.classList.add("shake");
      setTimeout(() => {
        enteredPin = "";
        renderHearts();
      }, 420);
    }
  }

  keypad.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.key !== undefined) handleDigit(btn.dataset.key);
    else if (btn.dataset.action === "backspace") handleBackspace();
    else if (btn.dataset.action === "clear") handleClear();
  });

  heartsRow.addEventListener("click", handleBackspace);

  window.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("open") && e.key === "Escape") {
      closeLightbox();
      return;
    }
    if (currentScreen !== 1) return;
    if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
    else if (e.key === "Backspace") handleBackspace();
    else if (e.key === "Escape") handleClear();
  });

  // Navigation buttons
  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const target = Number(btn.dataset.next);
      const rect = btn.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
      goToScreen(target);
      e.stopPropagation();
    });
  });

  // Playful "hmm pikir-pikir dulu" button
  btnHmm.addEventListener("click", () => {
    const msg = CONFIG.teaseMessages[Math.min(teaseCount, CONFIG.teaseMessages.length - 1)];
    teaseCount++;
    teaseText.textContent = msg;
    teaseText.classList.add("visible");
    btnHmm.classList.remove("btn-shake");
    void btnHmm.offsetWidth;
    btnHmm.classList.add("btn-shake");
    btnYes.style.transform = `scale(${Math.min(1 + teaseCount * 0.06, 1.18)})`;
  });

  // Scroll fade indicator
  function updateLetterFade() {
    const remaining = letterCard.scrollHeight - letterCard.scrollTop - letterCard.clientHeight;
    letterFade.classList.toggle("hidden", remaining < 24);
  }
  letterCard.addEventListener("scroll", updateLetterFade, { passive: true });

  // ==================== INTERACTIVE POLAROID GALLERY ====================
  function updateCounter() {
    photoCounter.textContent = `${photoIndex + 1} / ${photos.length}`;
  }

  function renderDeck() {
    polaroidDeck.innerHTML = "";
    const visibleCount = Math.min(3, photos.length);
    for (let offset = visibleCount - 1; offset >= 0; offset--) {
      const idx = (photoIndex + offset) % photos.length;
      const item = photos[idx];
      const card = document.createElement("div");
      card.className = "polaroid-card";

      const rot = offset === 0 ? (idx % 2 === 0 ? -1.4 : 1.4) : offset === 1 ? 4.5 : -5;
      const tx = offset === 0 ? 0 : offset === 1 ? 10 : -10;
      const ty = offset * 6;
      const scale = 1 - offset * 0.045;
      card.style.zIndex = `${10 - offset}`;
      card.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale})`;

      card.innerHTML = `
        <div class="polaroid-img-box">
          <img src="${item.src}" alt="Foto Aisya" style="object-position:${item.objectPos || "center center"}" draggable="false" />
          <span class="polaroid-sticker">${item.sticker || "💛"}</span>
          <span class="polaroid-tag">${item.tag || "aisya"}</span>
        </div>
        <p class="polaroid-caption">${item.caption}</p>
      `;

      if (offset === 0) {
        card.addEventListener("click", (e) => {
          e.stopPropagation();
          advanceDeck(1, card);
        });
      }
      polaroidDeck.appendChild(card);
    }
    updateCounter();
  }

  function advanceDeck(dir, cardEl) {
    const topCard = cardEl || polaroidDeck.lastElementChild;
    if (topCard && dir > 0) {
      const rect = topCard.getBoundingClientRect();
      spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
      topCard.classList.add("exit-left");
      setTimeout(() => {
        photoIndex = (photoIndex + dir + photos.length) % photos.length;
        renderDeck();
      }, 240);
    } else {
      photoIndex = (photoIndex + dir + photos.length) % photos.length;
      renderDeck();
    }
  }

  function renderGrid() {
    polaroidGrid.innerHTML = "";
    photos.forEach((item, idx) => {
      const el = document.createElement("div");
      el.className = "grid-item";
      const tilt = idx % 2 === 0 ? -2.2 : 2.2;
      el.style.transform = `rotate(${tilt}deg)`;
      el.innerHTML = `
        <img src="${item.src}" alt="Foto Aisya" style="object-position:${item.objectPos || "center center"}" loading="lazy" />
        <span>${item.sticker || "💛"} ${item.tag || "cute"}</span>
      `;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightbox(item);
      });
      polaroidGrid.appendChild(el);
    });
  }

  function openLightbox(item) {
    lightboxImg.src = item.src;
    lightboxImg.style.objectPosition = item.objectPos || "center center";
    lightboxCaption.textContent = item.caption || "";
    lightboxSticker.textContent = item.sticker || "💛";
    lightbox.classList.add("open");
    spawnBurst(window.innerWidth / 2, window.innerHeight / 2, 12);
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  prevPhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    advanceDeck(-1);
  });
  nextPhoto.addEventListener("click", (e) => {
    e.stopPropagation();
    advanceDeck(1);
  });

  shufflePhotos.addEventListener("click", (e) => {
    e.stopPropagation();
    for (let i = photos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [photos[i], photos[j]] = [photos[j], photos[i]];
    }
    photoIndex = 0;
    renderDeck();
    renderGrid();
    spawnBurst(window.innerWidth / 2, window.innerHeight * 0.48, 16);
  });

  modeToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    isGridMode = !isGridMode;
    deckView.classList.toggle("hidden", isGridMode);
    gridView.classList.toggle("hidden", !isGridMode);
    modeToggle.textContent = isGridMode ? "▣ tumpukan" : "▦ lihat semua";
    if (isGridMode) renderGrid();
  });

  // Render Orbiting mini photos on Screen 8
  function renderPhotoOrbit() {
    photoOrbit.innerHTML = "";
    const orbitPhotos = [
      "assets/aisya/photo-01.jpg",
      "assets/aisya/photo-03.jpg",
      "assets/aisya/photo-24.jpg",
      "assets/aisya/photo-07.jpg",
      "assets/aisya/photo-23.jpg",
      "assets/aisya/photo-18.jpg",
    ];
    const radius = window.innerHeight < 690 ? 104 : 118;
    orbitPhotos.forEach((src, i) => {
      const angle = (360 / orbitPhotos.length) * i;
      const el = document.createElement("div");
      el.className = "orbit-item";
      el.style.transform = `rotate(${angle}deg) translate(${radius}px) rotate(${-angle}deg)`;
      el.innerHTML = `<img src="${src}" alt="" />`;
      photoOrbit.appendChild(el);
    });
  }

  // Replay button
  btnReplay.addEventListener("click", () => {
    enteredPin = "";
    wrongAttempts = 0;
    teaseCount = 0;
    photoIndex = 0;
    isGridMode = false;
    deckView.classList.remove("hidden");
    gridView.classList.add("hidden");
    modeToggle.textContent = "▦ lihat semua";
    teaseText.textContent = "";
    teaseText.classList.remove("visible");
    pinError.classList.remove("visible");
    btnYes.style.transform = "";
    renderHearts();
    goToScreen(1);
  });

  // ==================== PARTICLES & TAP SPARKLES ====================
  const ambientSymbols = ["💛", "🤍", "✨", "♡", "🌼", "💛"];
  const burstSymbols = ["💛", "🤍", "✨", "💖", "🌸", "💛"];

  function initAmbient() {
    for (let i = 0; i < 16; i++) {
      const el = document.createElement("span");
      el.className = "ambient-particle";
      el.textContent = ambientSymbols[i % ambientSymbols.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.fontSize = `${12 + Math.random() * 10}px`;
      el.style.animationDuration = `${12 + Math.random() * 12}s`;
      el.style.animationDelay = `${-Math.random() * 20}s`;
      ambientLayer.appendChild(el);
    }
  }

  function spawnBurst(originX, originY, count = 16) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "burst-particle";
      el.textContent = burstSymbols[Math.floor(Math.random() * burstSymbols.length)];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 55 + Math.random() * 145;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 35;
      const rot = (Math.random() - 0.5) * 180;
      const dur = 680 + Math.random() * 520;
      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      el.style.fontSize = `${13 + Math.random() * 13}px`;
      el.style.setProperty("--tx", `${tx}px`);
      el.style.setProperty("--ty", `${ty}px`);
      el.style.setProperty("--rot", `${rot}deg`);
      el.style.animationDuration = `${dur}ms`;
      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), dur + 60);
    }
  }

  // Cute tiny sparkle burst wherever she taps on the background
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.target.closest(".polaroid-deck")) return;
    spawnBurst(e.clientX, e.clientY, 5);
  });

  // ==================== SOFT PASTEL FIREWORKS CANVAS ====================
  const fwCanvas = document.getElementById("fireworksCanvas");
  const fwCtx = fwCanvas.getContext("2d");
  let fwParticles = [];
  const fwColors = ["#FFD84D", "#FFE88A", "#FFB5C8", "#FFFFFF", "#F8B4D9"];

  function resizeCanvas() {
    fwCanvas.width = window.innerWidth;
    fwCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", () => {
    resizeCanvas();
    renderPhotoOrbit();
  });
  resizeCanvas();

  function launchFirework() {
    if (![5, 8, 9].includes(currentScreen)) return;
    const x = Math.random() * fwCanvas.width * 0.8 + fwCanvas.width * 0.1;
    const y = Math.random() * fwCanvas.height * 0.45 + fwCanvas.height * 0.08;
    const color = fwColors[Math.floor(Math.random() * fwColors.length)];
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20;
      const spd = 1.2 + Math.random() * 2.4;
      fwParticles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        alpha: 0.9,
        r: 2.2 + Math.random() * 2.2,
        color,
      });
    }
  }

  setInterval(launchFirework, 1400);

  function tickFireworks() {
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.025;
      p.alpha -= 0.015;
      if (p.alpha <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }
      fwCtx.globalAlpha = p.alpha;
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fwCtx.fill();
    }
    fwCtx.globalAlpha = 1;
    requestAnimationFrame(tickFireworks);
  }
  tickFireworks();

  // ==================== OPTIONAL SOFT MUSIC-BOX MELODY ====================
  let audioCtx = null;
  let musicTimer = null;
  let isPlaying = false;
  const melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 698.46,
    493.88, 587.33, 783.99, 587.33,
    523.25, 659.25, 1046.5, 783.99,
  ];
  let noteIndex = 0;

  function playNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  musicBtn.addEventListener("click", () => {
    if (!isPlaying) {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      isPlaying = true;
      musicBtn.classList.add("playing");
      musicIcon.textContent = "🎶";
      playNote(melody[noteIndex++ % melody.length]);
      musicTimer = setInterval(() => playNote(melody[noteIndex++ % melody.length]), 520);
    } else {
      isPlaying = false;
      clearInterval(musicTimer);
      musicTimer = null;
      musicBtn.classList.remove("playing");
      musicIcon.textContent = "🎵";
    }
  });

  // Boot
  hydrateContent();
  renderHearts();
  renderDeck();
  renderPhotoOrbit();
  initAmbient();
})();
