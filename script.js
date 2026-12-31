// =====================================================
// 💛 INTERAKSI & ANIMASI — HAPPY NEW YEAR 2027 💛
// =====================================================

(function () {
  const PIN_LENGTH = CONFIG.passcode.length;
  let enteredPin = "";
  let wrongAttempts = 0;
  let teaseCount = 0;
  let currentScreen = 1;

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

  // Populate dynamic text from CONFIG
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

    document.getElementById("letterTitle").textContent = CONFIG.letterTitle;
    const letterBody = document.getElementById("letterBody");
    letterBody.innerHTML = "";
    CONFIG.letterParagraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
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

  // Switch active screen with smooth transition
  function goToScreen(num) {
    const prev = document.getElementById(`screen-${currentScreen}`);
    const next = document.getElementById(`screen-${num}`);
    if (!next || prev === next) return;

    prev.classList.remove("active");
    next.classList.add("active");
    currentScreen = num;

    if (num === 2 || num === 4 || num === 5 || num === 7 || num === 8) {
      spawnBurst(window.innerWidth / 2, window.innerHeight * 0.42, 22);
    }
    if (num === 6) {
      letterCard.scrollTop = 0;
      updateLetterFade();
    }
  }

  // Passcode input handling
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
      spawnBurst(window.innerWidth / 2, window.innerHeight * 0.5, 28);
      setTimeout(() => goToScreen(2), 240);
    } else {
      const msg =
        CONFIG.wrongPinMessages[wrongAttempts % CONFIG.wrongPinMessages.length];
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
    const key = btn.dataset.key;
    const action = btn.dataset.action;
    if (key !== undefined) handleDigit(key);
    else if (action === "backspace") handleBackspace();
    else if (action === "clear") handleClear();
  });

  // Tap hearts row to backspace quickly
  heartsRow.addEventListener("click", handleBackspace);

  // Support physical keyboard input on Screen 1
  window.addEventListener("keydown", (e) => {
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
    const msg =
      CONFIG.teaseMessages[Math.min(teaseCount, CONFIG.teaseMessages.length - 1)];
    teaseCount++;
    teaseText.textContent = msg;
    teaseText.classList.add("visible");

    btnHmm.classList.remove("btn-shake");
    void btnHmm.offsetWidth;
    btnHmm.classList.add("btn-shake");

    const scaleBoost = Math.min(1 + teaseCount * 0.06, 1.18);
    btnYes.style.transform = `scale(${scaleBoost})`;
  });

  // Fade indicator inside scrollable love letter
  function updateLetterFade() {
    const remaining =
      letterCard.scrollHeight - letterCard.scrollTop - letterCard.clientHeight;
    letterFade.classList.toggle("hidden", remaining < 24);
  }
  letterCard.addEventListener("scroll", updateLetterFade, { passive: true });

  // Replay button
  btnReplay.addEventListener("click", () => {
    enteredPin = "";
    wrongAttempts = 0;
    teaseCount = 0;
    teaseText.textContent = "";
    teaseText.classList.remove("visible");
    pinError.classList.remove("visible");
    btnYes.style.transform = "";
    renderHearts();
    goToScreen(1);
  });

  // ==================== FLOATING HEARTS & SPARKLES ====================
  const ambientSymbols = ["💛", "🤍", "✨", "♡", "🌼", "💛"];
  const burstSymbols = ["💛", "🤍", "✨", "💖", "✨", "💛"];

  function initAmbient() {
    const count = 14;
    for (let i = 0; i < count; i++) {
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

  function spawnBurst(originX, originY, count = 18) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "burst-particle";
      el.textContent =
        burstSymbols[Math.floor(Math.random() * burstSymbols.length)];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 70 + Math.random() * 150;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 40;
      const rot = (Math.random() - 0.5) * 180;
      const dur = 750 + Math.random() * 550;

      el.style.left = `${originX}px`;
      el.style.top = `${originY}px`;
      el.style.fontSize = `${14 + Math.random() * 14}px`;
      el.style.setProperty("--tx", `${tx}px`);
      el.style.setProperty("--ty", `${ty}px`);
      el.style.setProperty("--rot", `${rot}deg`);
      el.style.animationDuration = `${dur}ms`;

      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), dur + 50);
    }
  }

  // ==================== OPTIONAL SOFT MUSIC-BOX MELODY ====================
  let audioCtx = null;
  let musicTimer = null;
  let isPlaying = false;
  // Gentle music-box arpeggio in C major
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

  function toggleMusic() {
    if (!isPlaying) {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      isPlaying = true;
      musicBtn.classList.add("playing");
      musicIcon.textContent = "🎶";
      playNote(melody[noteIndex % melody.length]);
      noteIndex++;
      musicTimer = setInterval(() => {
        playNote(melody[noteIndex % melody.length]);
        noteIndex++;
      }, 520);
    } else {
      isPlaying = false;
      clearInterval(musicTimer);
      musicTimer = null;
      musicBtn.classList.remove("playing");
      musicIcon.textContent = "🎵";
    }
  }

  musicBtn.addEventListener("click", toggleMusic);

  // Boot
  hydrateContent();
  renderHearts();
  initAmbient();
})();
