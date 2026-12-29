// ===================================
// NEW YEAR 2027 WEBSITE
// ===================================

// Countdown target: 1 January 2027, 00:00 IST
const targetDate = new Date("2027-01-01T00:00:00+05:30").getTime();

function updateCountdown() {
  const now = Date.now();
  const difference = targetDate - now;

  if (difference <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";

    document.querySelector(".countdown-title").textContent =
      "🎉 HAPPY NEW YEAR 2027 🎉";

    document.querySelector("h1").innerHTML =
      "HELLO <span>2027</span>";

    return;
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / (1000 * 60)) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  document.getElementById("days").textContent = days;
  document.getElementById("hours").textContent =
    String(hours).padStart(2, "0");

  document.getElementById("minutes").textContent =
    String(minutes).padStart(2, "0");

  document.getElementById("seconds").textContent =
    String(seconds).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);


// ===================================
// WISH POPUP
// ===================================

const wishBtn = document.getElementById("wishBtn");
const wishModal = document.getElementById("wishModal");
const closeBtn = document.getElementById("closeBtn");
const okBtn = document.getElementById("okBtn");

wishBtn.addEventListener("click", () => {
  wishModal.style.display = "flex";
});

closeBtn.addEventListener("click", () => {
  wishModal.style.display = "none";
});

okBtn.addEventListener("click", () => {
  wishModal.style.display = "none";
});

wishModal.addEventListener("click", (event) => {
  if (event.target === wishModal) {
    wishModal.style.display = "none";
  }
});


// ===================================
// RANDOM SHOOTING STARS
// ===================================

function createStar() {
  const star = document.createElement("div");

  star.style.position = "fixed";
  star.style.width = "3px";
  star.style.height = "3px";
  star.style.borderRadius = "50%";
  star.style.background = "#ffffff";
  star.style.boxShadow = "0 0 12px #c9a3ff";
  star.style.left = Math.random() * 100 + "vw";
  star.style.top = "-5px";
  star.style.zIndex = "0";
  star.style.pointerEvents = "none";

  document.body.appendChild(star);

  const duration = 3000 + Math.random() * 3000;

  star.animate([
    { transform: "translateY(0)", opacity: 1 },
    { transform: `translateY(${window.innerHeight + 20}px)`, opacity: 0 }
  ], {
    duration: duration,
    easing: "linear"
  });

  setTimeout(() => star.remove(), duration);
}

setInterval(createStar, 900);

console.log("NEW YEAR 2027 WEBSITE LOADED SUCCESSFULLY!");
