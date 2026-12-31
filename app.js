
// ===================================
// NEW YEAR 2027 - APP JS V6
// PERMANENT UNLOCK + MUSIC + WISH
// ===================================

"use strict";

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
let particles = [];
let fireworksRunning = false;

// ===================================
// UNLOCK
// ===================================

function unlockSurprise() {
  ["days", "hours", "minutes", "seconds"].forEach(id => {
    $(id).textContent = "00";
  });

  $("countdownTitle").textContent = "✨ HAPPY NEW YEAR 2027 ✨";
  $("wishBtn").disabled = false;
  $("wishBtn").textContent = "✨ OPEN YOUR NEW YEAR SURPRISE";
}

unlockSurprise();

// ===================================
// GITHUB PLAYLIST
// ===================================

function makeRawUrl(path) {
  return `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

async function getFolderFiles(folder = "") {
  const url = folder
    ? `https://api.github.com/repos/${OWNER}/${REPO}/contents/${folder}?ref=${BRANCH}`
    : `https://api.github.com/repos/${OWNER}/${REPO}/contents/?ref=${BRANCH}`;

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json"
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.json();
}

function showPlaylistMessage(message) {
  const p = document.createElement("p");
  p.className = "playlist-message";
  p.textContent = message;
  playlistBox.appendChild(p);
}

async function loadPlaylist() {
  playlistBox.innerHTML = "";
  $("songCount").textContent = "Loading music library...";

  musicBtn.disabled = true;
  prevBtn.disabled = true;
  nextBtn.disabled = true;

  try {
    const rootFiles = await getFolderFiles();

    if (!Array.isArray(rootFiles)) {
      throw new Error("Invalid GitHub response.");
    }

    let allFiles = [...rootFiles];

    const folder = rootFiles.find(file =>
      file.type === "dir" &&
      file.name.toLowerCase() === "songs"
    );

    if (folder) {
      const folderFiles = await getFolderFiles(folder.path);

      if (Array.isArray(folderFiles)) {
        allFiles.push(...folderFiles);
      }
    }

    const unique = new Map();

    allFiles.forEach(file => {
      if (
        file.type === "file" &&
        file.name.toLowerCase().endsWith(".mp3")
      ) {
        unique.set(file.path, file);
      }
    });

    songs = [...unique.values()]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(file => ({
        name: file.name
          .replace(/\.mp3$/i, "")
          .replace(/^AudioCutter_/i, ""),
        url: makeRawUrl(file.path)
      }));

    playlistBox.innerHTML = "";

    if (!songs.length) {
      $("songCount").textContent = "No MP3 files found.";
      showPlaylistMessage("Upload MP3 files to the repository root or Songs folder.");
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
    console.error("Playlist error:", error);

    $("songCount").textContent = "Playlist could not load.";
    playlistBox.innerHTML = "";

    showPlaylistMessage(error.message);

    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "song-item";
    retry.textContent = "↻ RETRY LOADING SONGS";

    retry.addEventListener("click", loadPlaylist);
    playlistBox.appendChild(retry);
  }
}

// ===================================
// PLAYER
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
  } catch (error) {
    console.error("Playback error:", error);
    $("songTitle").textContent = "Tap PLAY to start: " + song.name;
  }
}

musicBtn.addEventListener("click", async () => {
  if (!songs.length) return;

  if (currentSong === -1) {
    await playSong(0);
  } else if (audio.paused) {
    try {
      await audio.play();
    } catch (error) {
      console.error(error);
    }
  } else {
    audio.pause();
  }
});

prevBtn.addEventListener("click", () => {
  if (songs.length) playSong(currentSong - 1);
});

nextBtn.addEventListener("click", () => {
  if (songs.length) playSong(currentSong + 1);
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

// ===================================
// WISH PAGE
// ===================================

$("wishBtn").addEventListener("click", () => {
  const name = $("visitorName").value.trim();

  $("wishHeading").textContent = name
    ? `Wishing You a Beautiful Year, ${name}!`
    : "Wishing You a Beautiful Year!";

  $("homePage").hidden = true;
  $("wishPage").hidden = false;

  window.scrollTo(0, 0);
});

$("backBtn").addEventListener("click", () => {
  $("wishPage").hidden = true;
  $("homePage").hidden = false;

  window.scrollTo(0, 0);
});

// ===================================
// SHARE
// ===================================

async function shareContent(title, message) {
  const data = {
    title,
    text: message,
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(data);
    } else {
      await navigator.clipboard.writeText(
        `${message}\n${window.location.href}`
      );
      alert("Website link copied!");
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
    "✨ New Year 2027 surprise! 🎆"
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

  if (Math.random() < 0.045) {
    createFirework();
  }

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

startFireworks();

// ===================================
// START
// ===================================

loadPlaylist();

console.log("NEW YEAR 2027 APP V6 LOADED");

