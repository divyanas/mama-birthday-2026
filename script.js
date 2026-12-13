// Personalization Keywords
const ALLOWED_KEYWORDS = ["mama", "ranjith", "ranjith mama", "uncle", "appu"];
const BIRTHDAY_AT = new Date("2026-12-14T00:00:00+05:30");
const SENDER_NAME = "APPU";

// Elements
const gateScreen = document.getElementById("gate-screen");
const introCountdownScreen = document.getElementById("intro-countdown-screen");
const introNumberEl = document.getElementById("intro-number");
const mainContent = document.getElementById("main-content");
const unlockForm = document.getElementById("unlock-form");
const unlockInput = document.getElementById("unlock-input");
const gateError = document.getElementById("gate-error");
const heroTitle = document.getElementById("hero-title");
const footerName = document.getElementById("footer-name");
const audioBtn = document.getElementById("audio-btn");
const bgAudio = document.getElementById("bg-audio");
let isPlaying = false;
let countdownTimerId = null;

function showScreen(screenEl, flexType = "flex") {
  if (!screenEl) return;
  screenEl.classList.remove("hidden-screen");
  screenEl.classList.add("active-screen");
  screenEl.style.display = flexType;
  screenEl.style.opacity = "1";
}

function hideScreen(screenEl) {
  if (!screenEl) return;
  screenEl.style.opacity = "0";
  setTimeout(() => {
    screenEl.classList.remove("active-screen");
    screenEl.classList.add("hidden-screen");
    screenEl.style.display = "none";
  }, 350);
}

// 1. Gate Unlock Switch -> Triggers 3, 2, 1 Countdown
if (unlockForm) {
  unlockForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const inputVal = (unlockInput && unlockInput.value ? unlockInput.value : "").trim().toLowerCase();

    if (!inputVal) {
      if (gateError) gateError.textContent = "Please enter your keyword.";
      return;
    }

    if (!ALLOWED_KEYWORDS.includes(inputVal)) {
      if (gateError) gateError.textContent = "Incorrect keyword! Try 'Mama'.";
      return;
    }

    if (gateError) gateError.textContent = "";

    if (bgAudio) {
      bgAudio.play().then(() => {
        isPlaying = true;
        if (audioBtn) audioBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause Music';
      }).catch(() => {
        isPlaying = false;
        if (audioBtn) audioBtn.innerHTML = '<i class="fa-solid fa-music"></i> Play Music';
      });
    }

    hideScreen(gateScreen);
    setTimeout(() => {
      startIntroCountdown();
    }, 360);
  });
}

// 2. Dramatic 3 - 2 - 1 Countdown Sequence
function startIntroCountdown() {
  if (!introCountdownScreen || !introNumberEl) {
    showScreen(mainContent, "flex");
    startExperience();
    return;
  }

  showScreen(introCountdownScreen, "flex");

  let count = 3;
  const triggerNumberAnim = (val) => {
    introNumberEl.textContent = val;
    introNumberEl.classList.remove("pulse-pop");
    void introNumberEl.offsetWidth;
    introNumberEl.classList.add("pulse-pop");
  };

  triggerNumberAnim(count);

  const stepTimer = setInterval(() => {
    count--;
    if (count > 0) {
      triggerNumberAnim(count);
    } else {
      clearInterval(stepTimer);
      hideScreen(introCountdownScreen);
      setTimeout(() => {
        showScreen(mainContent, "flex");
        startExperience();
      }, 360);
    }
  }, 1000);
}

// 3. Start Main Celebration Experience
function startExperience() {
  if (heroTitle) heroTitle.textContent = "Happy Birthday, Mama! 👑";
  if (footerName) footerName.textContent = SENDER_NAME;

  triggerConfetti();
  triggerEmojiRain();
  startCountdown();
  initTypewriter();
  updatePhotoCount();

  try {
    initScratchCard();
  } catch (err) {
    console.warn("Scratch card init skipped:", err);
  }

  try {
    init3DTilt();
  } catch (err) {
    console.warn("3D tilt init skipped:", err);
  }
}

// 4. Birthday Countdown Timer (with 10 -> 0 sweep in < 1s at zero / after 12 AM)
function startCountdown() {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minsEl = document.getElementById("mins");
  const secsEl = document.getElementById("secs");
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  if (countdownTimerId) clearInterval(countdownTimerId);
  let finishedSweep = false;
  let sweepIntervalId = null;

  function runZeroSweep() {
    if (finishedSweep || sweepIntervalId) return;

    daysEl.textContent = "00";
    hoursEl.textContent = "00";
    minsEl.textContent = "00";

    let fastSec = 10;
    secsEl.textContent = String(fastSec).padStart(2, "0");

    sweepIntervalId = setInterval(() => {
      fastSec--;
      if (fastSec >= 0) {
        secsEl.textContent = String(fastSec).padStart(2, "0");
      } else {
        clearInterval(sweepIntervalId);
        sweepIntervalId = null;
        finishedSweep = true;
        secsEl.textContent = "00";
      }
    }, 85); // 11 steps (10 down to 0) * 85ms ≈ 0.93s total
  }

  function tick() {
    const diff = BIRTHDAY_AT.getTime() - Date.now();

    if (diff <= 0) {
      if (countdownTimerId) {
        clearInterval(countdownTimerId);
        countdownTimerId = null;
      }
      runZeroSweep();
      return;
    }

    daysEl.textContent = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0");
    hoursEl.textContent = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0");
    minsEl.textContent = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
    secsEl.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
  }

  tick();
  if (BIRTHDAY_AT.getTime() - Date.now() > 0) {
    countdownTimerId = setInterval(tick, 1000);
  }
}

// 5. Confetti Cannon Function
function triggerConfetti() {
  if (typeof confetti === "function") {
    confetti({
      particleCount: 180,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#f59e0b", "#ff8fab", "#38bdf8", "#ffffff"]
    });
  }
}

// 6. Floating Emoji Rain Function (5 - 8 seconds)
function triggerEmojiRain() {
  const emojis = ["❤️", "🎈", "⭐", "👑", "🎂", "💖", "✨"];
  for (let i = 0; i < 25; i++) {
    setTimeout(() => {
      const span = document.createElement("span");
      span.className = "floating-emoji";
      span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      span.style.left = Math.random() * window.innerWidth + "px";

      const duration = 5 + Math.random() * 3;
      span.style.animationDuration = duration + "s";

      document.body.appendChild(span);
      setTimeout(() => span.remove(), duration * 1000 + 500);
    }, i * 120);
  }
}

// 7. Audio Player Toggle
if (audioBtn && bgAudio) {
  audioBtn.addEventListener("click", () => {
    if (isPlaying) {
      bgAudio.pause();
      audioBtn.innerHTML = '<i class="fa-solid fa-music"></i> Play Music';
      isPlaying = false;
    } else {
      bgAudio.play().then(() => {
        audioBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause Music';
        isPlaying = true;
      }).catch(() => {});
    }
  });
}

// 8. Digital Scratch-Off Card Logic
const scratchCanvas = document.getElementById("scratch-canvas");
const scratchCtx = scratchCanvas ? scratchCanvas.getContext("2d") : null;
let isScratching = false;

function initScratchCard() {
  if (!scratchCanvas || !scratchCtx) return;
  const width = scratchCanvas.offsetWidth || 420;
  const height = scratchCanvas.offsetHeight || 220;
  scratchCanvas.width = width;
  scratchCanvas.height = height;

  scratchCtx.globalCompositeOperation = "source-over";
  scratchCtx.fillStyle = "#94a3b8";
  scratchCtx.fillRect(0, 0, width, height);

  scratchCtx.font = "bold 15px Outfit, sans-serif";
  scratchCtx.fillStyle = "#0f172a";
  scratchCtx.textAlign = "center";
  scratchCtx.fillText("✨ Scratch here with mouse or finger ✨", width / 2, height / 2);
}

window.addEventListener("resize", () => {
  if (scratchCanvas && scratchCanvas.offsetWidth > 0) {
    initScratchCard();
  }
});

function scratch(e) {
  if (!isScratching || !scratchCanvas || !scratchCtx) return;
  const rect = scratchCanvas.getBoundingClientRect();
  const touch = e.touches && e.touches[0];
  const clientX = typeof e.clientX === "number" ? e.clientX : touch ? touch.clientX : null;
  const clientY = typeof e.clientY === "number" ? e.clientY : touch ? touch.clientY : null;
  if (clientX === null || clientY === null) return;

  const x = clientX - rect.left;
  const y = clientY - rect.top;

  scratchCtx.globalCompositeOperation = "destination-out";
  scratchCtx.beginPath();
  scratchCtx.arc(x, y, 28, 0, Math.PI * 2);
  scratchCtx.fill();
}

if (scratchCanvas) {
  scratchCanvas.addEventListener("mousedown", () => { isScratching = true; });
  scratchCanvas.addEventListener("mousemove", scratch);
  window.addEventListener("mouseup", () => { isScratching = false; });

  scratchCanvas.addEventListener("touchstart", (e) => { isScratching = true; scratch(e); }, { passive: true });
  scratchCanvas.addEventListener("touchmove", scratch, { passive: true });
  window.addEventListener("touchend", () => { isScratching = false; });
}

// 9. Virtual Cake & Candle Blowing Logic
const candles = document.querySelectorAll(".candle");
const blowAllBtn = document.getElementById("blow-all-btn");
const wishStatus = document.getElementById("wish-status");

function checkCandles() {
  if (!wishStatus) return;
  const unlit = Array.from(candles).filter((c) => c.getAttribute("data-lit") === "false");

  if (candles.length > 0 && unlit.length === candles.length) {
    wishStatus.textContent = "🎉 Wish Granted! May all your dreams come true, Mama! 🎉";
    triggerConfetti();
  } else {
    wishStatus.textContent = `${candles.length - unlit.length} candles remaining... blow them out!`;
  }
}

candles.forEach((candle) => {
  candle.addEventListener("click", () => {
    candle.setAttribute("data-lit", "false");
    checkCandles();
  });
});

if (blowAllBtn) {
  blowAllBtn.addEventListener("click", () => {
    candles.forEach((candle) => candle.setAttribute("data-lit", "false"));
    checkCandles();
  });
}

// 10. Interactive Envelope & Photo Drawer Toggle
const envelopeTrigger = document.getElementById("envelope-trigger");
const photoDrawer = document.getElementById("photo-drawer");

if (envelopeTrigger && photoDrawer) {
  envelopeTrigger.addEventListener("click", () => {
    envelopeTrigger.classList.toggle("open");
    photoDrawer.classList.toggle("drawer-open");
    if (photoDrawer.classList.contains("drawer-open")) {
      setTimeout(() => initScratchCard(), 50);
    }
  });
}

function updatePhotoCount() {
  const countEl = document.getElementById("photo-count");
  if (!countEl) return;
  const cards = document.querySelectorAll(".drawer-card");
  countEl.textContent = cards.length;
}

// 11. Fullscreen Modal Preview for Drawer Photos
const modal = document.getElementById("modal");
const modalImg = document.getElementById("modal-img");
const modalCaption = document.getElementById("modal-caption");
const modalClose = document.getElementById("modal-close");
const modalOverlay = document.querySelector(".modal-overlay");

function closeModal() {
  if (modal) modal.classList.add("hidden-modal");
}

document.querySelectorAll(".drawer-card").forEach((card) => {
  card.addEventListener("click", () => {
    const img = card.querySelector("img");
    if (!img || !modal || !modalImg || !modalCaption) return;
    modalImg.src = img.src;
    modalCaption.textContent = card.dataset.caption || "";
    modal.classList.remove("hidden-modal");
  });
});

if (modalClose) modalClose.addEventListener("click", closeModal);
if (modalOverlay) modalOverlay.addEventListener("click", closeModal);

// 12. Typewriter Note
const messageText =
`Dear Mama,

On your special day, I want to take a moment to express how grateful we are to have you in our lives. Thank you for your guidance, wisdom, and constant encouragement.

May the upcoming year bring you boundless happiness, peace, great health, and continued success!

With lots of love,
${SENDER_NAME}`;

function initTypewriter() {
  const box = document.getElementById("typewriter-text");
  if (!box) return;
  let charIdx = 0;
  box.textContent = "";

  function type() {
    if (charIdx < messageText.length) {
      box.textContent += messageText.charAt(charIdx);
      charIdx++;
      setTimeout(type, 30);
    }
  }
  type();
}

// 13. Download Letter
const downloadLetterBtn = document.getElementById("download-letter");
if (downloadLetterBtn) {
  downloadLetterBtn.addEventListener("click", () => {
    const blob = new Blob([messageText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Letter_For_Mama.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

// 14. 3D Tilt & Holographic Mouse Hover Effect
function init3DTilt() {
  document.querySelectorAll(".drawer-card, .glass-card").forEach((card) => {
    if (card.dataset.tiltBound === "true") return;
    card.dataset.tiltBound = "true";

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = -((y - centerY) / centerY) * 8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transition = "transform 0.1s ease, box-shadow 0.3s ease";
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      card.style.boxShadow = "0 20px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(245, 158, 11, 0.2)";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transition = "transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.5s ease";
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      card.style.boxShadow = "";
    });
  });
}

// Scroll Top Button
const scrollTopBtn = document.getElementById("scroll-top");
if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}