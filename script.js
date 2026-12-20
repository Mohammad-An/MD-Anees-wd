/* ==========================================================================
   EASY CONFIGURATION — Edit Names, Date, Email, or Naat Audio Here
   ========================================================================== */
const CONFIG = {
  groomName: "Shaik Mohammad Anees",
  groomParents: "Son of Mr. & Mrs. Shaik Mohammad Saleha",
  brideName: "Shaik Gousiya",
  brideParents: "Daughter of Mr. & Mrs. Shaik Fazululla",
  nikahDateISO: "2027-01-03T11:30:00+05:30",
  rsvpEmail: "shaikmohammadanees231@gmail.com",
  // Place your MP3 file in the same folder named "naat.mp3" (or paste a direct MP3 URL)
  naatAudioSrc: "naat.mp3",
  naatVolume: 0.45
};

function enterFullscreen() {
  const el = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  if (el.requestFullscreen) {
    el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  } else if (el.webkitRequestFullscreen) {
    el.webkitRequestFullscreen();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("groomName").textContent = CONFIG.groomName;
  document.getElementById("groomParents").textContent = CONFIG.groomParents;
  document.getElementById("brideName").textContent = CONFIG.brideName;
  document.getElementById("brideParents").textContent = CONFIG.brideParents;

  const doorOverlay = document.getElementById("doorOverlay");
  const revealEls = document.querySelectorAll(".reveal");
  const bgNaat = document.getElementById("bgNaat");
  let naatStarted = false;

  if (bgNaat && CONFIG.naatAudioSrc) {
    bgNaat.src = CONFIG.naatAudioSrc;
    bgNaat.volume = 0;
  }

  function startNaat() {
    if (!bgNaat || !CONFIG.naatAudioSrc || naatStarted) return;
    const playPromise = bgNaat.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          naatStarted = true;
          // Smooth volume fade-in over ~1.5s
          const targetVol = Math.min(1, Math.max(0.05, CONFIG.naatVolume));
          let vol = 0;
          const fadeInterval = setInterval(() => {
            vol = Math.min(targetVol, vol + 0.03);
            bgNaat.volume = vol;
            if (vol >= targetVol) clearInterval(fadeInterval);
          }, 100);
        })
        .catch(() => {
          // Silently ignore if audio file is missing or blocked
        });
    }
  }

  // Auto-pause when user minimizes browser or switches tabs, resume when back
  document.addEventListener("visibilitychange", () => {
    if (!bgNaat || !naatStarted) return;
    if (document.hidden) {
      bgNaat.pause();
    } else {
      bgNaat.play().catch(() => {});
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  function startReveals() {
    revealEls.forEach((el) => observer.observe(el));
    if (revealEls[0]) revealEls[0].classList.add("visible");
  }

  function openInvitation() {
    if (!doorOverlay || doorOverlay.classList.contains("opening")) return;
    enterFullscreen();
    startNaat();
    doorOverlay.classList.add("opening");
    startReveals();

    setTimeout(() => {
      doorOverlay.classList.add("fade-out");
      spawnPetals();
    }, 950);

    setTimeout(() => {
      doorOverlay.remove();
    }, 1550);
  }

  if (doorOverlay) {
    doorOverlay.addEventListener("click", openInvitation);
    doorOverlay.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openInvitation();
      }
    });
  }

  // Spawn 14 lightweight CSS petals AFTER doors open
  function spawnPetals() {
    const stage = document.getElementById("petalStage");
    if (!stage) return;
    const colors = ["#efc8be", "#f4dfc8", "#d48c7e", "#efe1bc", "#e5b0a2"];
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      const size = 9 + (i % 4) * 3;
      p.style.width = size + "px";
      p.style.height = Math.round(size * 0.72) + "px";
      p.style.left = (4 + i * 6.8) + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (9.5 + (i % 5) * 2.2) + "s";
      p.style.animationDelay = (i * 0.85) + "s";
      p.style.setProperty("--dx", (i % 2 === 0 ? 40 : -40) + "px");
      stage.appendChild(p);
    }
  }

  // Live Countdown
  const targetTime = new Date(CONFIG.nikahDateISO).getTime();
  const elDays = document.getElementById("cdDays");
  const elHours = document.getElementById("cdHours");
  const elMins = document.getElementById("cdMins");
  const elSecs = document.getElementById("cdSecs");

  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    elDays.textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
    elHours.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
    elMins.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
    elSecs.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Email RSVP Handler
  document.getElementById("rsvpForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("guestName").value.trim();
    const guests = document.getElementById("guestCount").value;
    const status = document.getElementById("attendance").value;
    const note = document.getElementById("duaNote").value.trim();

    const subject = encodeURIComponent("Nikah RSVP — " + name + " (" + status + ")");
    const lines = [
      "Assalamu Alaikum,",
      "",
      "RSVP Details for " + CONFIG.groomName + " & " + CONFIG.brideName + "'s Nikah:",
      "• Guest Name: " + name,
      "• Attendance: " + status,
      "• Number of Guests: " + guests,
      "• Blessings / Note: " + (note || "BarakAllahu Lakuma"),
      "",
      "JazakAllah Khair."
    ];
    const body = encodeURIComponent(lines.join("\n"));
    window.location.href = "mailto:" + CONFIG.rsvpEmail + "?subject=" + subject + "&body=" + body;
  });
});
