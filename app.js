
// ===================================
// NEW YEAR 2027 - APP JS V4
// ===================================

const TARGET_DATE = new Date("2027-01-01T00:00:00+05:30").getTime();

const OWNER = "abcd890xy";
const REPO = "New-Year-2027";
const BRANCH = "main";

const $ = id => document.getElementById(id);

const audio = $("backgroundMusic");
const playlistBox = $("playlist");
const musicBtn = $("musicBtn");
const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");

let songs = [];
let currentSong = -1;
let unlocked = false;
let fireworksRunning = false;
let particles = [];

// ===================================
// COUNTDOWN
// ===================================

function unlockSurprise() {
  if (unlocked) return;

  unlocked = true;

  $("countdownTitle").textContent = "🎉 HAPPY NEW YEAR 2027 🎉";
  document.querySelector(".hero h1").innerHTML = "HELLO <span>2027</span>";

  $("wishBtn").disabled = false;
  $("wishBtn").textContent = "✨ OPEN YOUR NEW YEAR SURPRISE";

  startFireworks();
}

function updateCountdown() {
  const difference = TARGET_DATE - Date.now();

  if (difference <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach(id => {
      $(id).textContent = "00";
    });

    unlockSurprise();
    return;
  }

  $("days").textContent = String(
    Math.floor(difference / 86400000)
  ).padStart(2, "0");

  $("hours").textContent = String(
    Math.floor((difference / 3600000) % 24)
  ).padStart(2, "0");

  $("minutes").textContent = String(
    Math.floor((difference / 60000) % 60)
  ).padStart(2, "0");

  $("seconds").textContent = String(
    Math.floor((difference / 1000) % 60)
  ).padStart(2, "0");
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ===================================
// GITHUB SONG LOADER
// Loads root + Songs folder
// ===================================

function makeRawUrl(path) {
  const encoded = path.split("/")
    .map(part => encodeURIComponent(part))
    .join("/");

  return `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${encoded}`;
}

async function getFolderFiles(folder = "") {
  const url = folder
    ? `https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(folder)}?ref=${BRANCH}`
    : `https://api.github.com/repos/${OWNER}/${REPO}/contents/?ref=${BRANCH}`;

  const response = await fetch(url, {
    cache: "no-store",
    headers: { Accept: "application/vnd.github+json" }
  });

  if (!response.ok) {
    throw new Error(
      `GitHub request failed (${response.status})`
    );
  }

  return response.json();
}

async function loadPlaylist() {
  playlistBox.innerHTML = "";
  $("songCount").textContent = "Loading songs from GitHub...";

  const loading = document.createElement("p");
  loading.textContent = "Please wait...";
  loading.style.color = "#aaa2c8";
  playlistBox.appendChild(loading);

  try {
    const rootFiles = await getFolderFiles();

    if (!Array.isArray(rootFiles)) {
      throw new Error("GitHub did not return a file list.");
    }

    let allFiles = [...rootFiles];

    const songsFolder = rootFiles.find(item =>
      item.type === "dir" &&
      item.name.toLowerCase() === "songs"
    );

    if (songsFolder) {
      try {
        const folderFiles = await getFolderFiles("Songs");
        if (Array.isArray(folderFiles)) {
          allFiles = allFiles.concat(folderFiles);
        }
      } catch (folderError) {
        console.warn("Songs folder could not be loaded:", folderError);
      }
    }

    const uniqueFiles = new Map();

    allFiles.forEach(file => {
      if (
        file.type === "file" &&
        file.name.toLowerCase().endsWith(".mp3")
      ) {
        uniqueFiles.set(file.path, file);
      }
    });

    songs = [...uniqueFiles.values()]
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: "base"
        })
      )
      .map(file => ({
        name: file.name.replace(/\.mp3$/i, "")
          .replace(/^AudioCutter_/i, ""),
        path: file.path,
        url: makeRawUrl(file.path)
      }));

    playlistBox.innerHTML = "";

    if (!songs.length) {
      $("songCount").textContent = "No MP3 songs found.";
      showPlaylistMessage(
        "No MP3 files found in the repository root or Songs folder."
      );
      return;
    }

    $("songCount").textContent = `🎵 ${songs.length} songs available`;

    songs.forEach((song, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "song-item";
      button.textContent = `${index + 1}. ${song.name}`;

      button.addEventListener("click", () => playSong(index));

      playlistBox.appendChild(button);
    });

    musicBtn.disabled = false;
    prevBtn.disabled = false;
    nextBtn.disabled = false;

    $("songTitle").textContent = "Choose a song from the playlist";

  } catch (error) {
    console.error("Playlist loading error:", error);

    $("songCount").textContent = "Playlist could not load.";
    playlistBox.innerHTML = "";

    showPlaylistMessage(error.message);

    const retry = document.createElement("button");
    retry.className = "song-item";
    retry.type = "button";
    retry.textContent = "↻ RETRY LOADING SONGS";
    retry.addEventListener("click", loadPlaylist);

    playlistBox.appendChild(retry);
  }
}

function showPlaylistMessage(message) {
  const p = document.createElement("p");
  p.textContent = message;
  p.style.color = "#ffb6b6";
  p.style.fontSize = "12px";
  p.style.padding = "10px";
  playlistBox.appendChild(p);
}

// ===================================
// MUSIC PLAYER
// ===================================

function updatePlaylistUI() {
  document.querySelectorAll("#playlist .song-item").forEach((item, index) => {
    item.classList.toggle("active", index === currentSong);
  });
}

async function playSong(index) {
  if (!songs.length) return;

  currentSong = (index + songs.length) % songs.length;

  const song = songs[currentSong];

  audio.pause();
  audio.src = song.url;
  audio.load();

  $("songTitle").textContent = song.name;
  updatePlaylistUI();

  try {
    await audio.play();
    musicBtn.textContent = "⏸ PAUSE";
  } catch (error) {
    console.error("Audio playback error:", error);
    musicBtn.textContent = "▶ PLAY";
    $("songTitle").textContent = "Tap PLAY to start: " + song.name;
  }
}

musicBtn.addEventListener("click", async () => {
  if (!songs.length) return;

  if (currentSong === -1) {
    await playSong(0);
    return;
  }

  if (audio.paused) {
    try {
      await audio.play();
      musicBtn.textContent = "⏸ PAUSE";
    } catch (error) {
      console.error(error);
    }
  } else {
    audio.pause();
    musicBtn.textContent = "▶ PLAY";
  }
});

prevBtn.addEventListener("click", () => {
  if (songs.length) {
    playSong(currentSong - 1);
  }
});

nextBtn.addEventListener("click", () => {
  if (songs.length) {
    playSong(currentSong + 1);
  }
});

audio.addEventListener("ended", () => {
  if (songs.length) playSong(currentSong + 1);
});

audio.addEventListener("play", () => {
  musicBtn.textContent = "⏸ PAUSE";
});

audio.addEventListener("pause", () => {
  musicBtn.textContent = "▶ PLAY";
});

$("volumeControl").addEventListener("input", event => {
  audio.volume = Number(event.target.value);
});

audio.volume = 0.7;

loadPlaylist();

// ===================================
// WISH PAGE
// ===================================

$("wishBtn").addEventListener("click", () => {
  if (!unlocked) return;

  const name = $("visitorName").value.trim();

  $("wishHeading").textContent = name
    ? `Wishing You a Beautiful Year, ${name}!`
    : "Wishing You a Beautiful Year!";

  $("homePage").hidden = true;
  $("wishPage").hidden = false;

  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("backBtn").addEventListener("click", () => {
  $("wishPage").hidden = true;
  $("homePage").hidden = false;

  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ===================================
// SHARE
// ===================================

async function shareContent(title, text) {
  const data = {
    title,
    text,
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(data);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(
        `${text}\n${window.location.href}`
      );
      alert("Link copied successfully!");
    } else {
      prompt("Copy website link:", window.location.href);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Share error:", error);
    }
  }
}

$("shareBtn").addEventListener("click", () => {
  shareContent(
    "New Year 2027",
    "✨ Countdown dekho aur New Year surprise enjoy karo!"
  );
});

$("wishShareBtn").addEventListener("click", () => {
  const name = $("visitorName").value.trim();

  shareContent(
    "Happy New Year 2027",
    name
      ? `${name} ki taraf se Happy New Year 2027! 🎉`
      : "Wishing you a magical New Year 2027! 🎉"
  );
});

// ===================================
// FIREWORKS
// ===================================

const canvas = $("fireworks");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createFirework() {
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height * 0.65;
  const hue = Math.random() * 360;

  for (let i = 0; i < 45; i++) {
    const angle = Math.PI * 2 * i / 45;
    const speed = 1 + Math.random() * 4;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 70,
      hue
    });
  }
}

function animateFireworks() {
  if (!fireworksRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (Math.random() < 0.045) createFirework();

  particles = particles.filter(p => p.life > 0);

  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.025;
    p.life--;

    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${p.hue},100%,70%,${p.life / 70})`;
    ctx.fill();
  });

  requestAnimationFrame(animateFireworks);
}

function startFireworks() {
  if (fireworksRunning) return;

  fireworksRunning = true;
  animateFireworks();
}

$("celebrateBtn").addEventListener("click", () => {
  startFireworks();

  for (let i = 0; i < 5; i++) {
    setTimeout(createFirework, i * 250);
  }
});

console.log("NEW YEAR 2027 APP V4 LOADED");
