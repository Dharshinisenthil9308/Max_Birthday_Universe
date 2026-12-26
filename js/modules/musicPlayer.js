/* ==========================================================================
   MUSIC PLAYER — Minimal Floating Glass Pill (Silence-Safe!)
   Automatically handles missing audio files gracefully with zero errors.
   Drop your MP3 into assets/audio/birthday-theme.mp3 (or change src in
   js/config.js) to enable seamless fade-in playback.
   ========================================================================== */

import { createEl } from "../utils/dom.js";

export function initMusicPlayer(audioConfig) {
  const host = document.getElementById("music-player");
  if (!host || !audioConfig?.enabled) {
    return { playWithFade() {}, toggle() {} };
  }

  const audio = new Audio();
  audio.src = audioConfig.src;
  audio.loop = true;
  audio.autoplay = true;
  audio.preload = "auto";
  audio.volume = 0;

  let isPlaying = false;
  let isMuted = false;
  let hasError = false;
  let userPaused = false;
  let fadeTimer = null;
  let unlockBound = false;

  const unlockEvents = ["pointerdown", "touchstart", "keydown", "click"];

  function removeUnlockListeners() {
    if (!unlockBound) return;
    unlockBound = false;
    unlockEvents.forEach((evt) => {
      window.removeEventListener(evt, handleFirstGesture, { capture: true });
    });
  }

  function handleFirstGesture(e) {
    if (userPaused || isPlaying || hasError) {
      removeUnlockListeners();
      return;
    }
    // Don't double-trigger if the user directly tapped the play/pause button
    if (e.target && host.contains(e.target)) return;
    playWithFade();
  }

  function bindUnlockListeners() {
    if (unlockBound || isPlaying || hasError || userPaused) return;
    unlockBound = true;
    unlockEvents.forEach((evt) => {
      window.addEventListener(evt, handleFirstGesture, { capture: true, passive: true });
    });
  }

  // Build compact glass UI
  const playBtn = createEl("button", "music-player__play", {
    type: "button",
    "aria-label": audioConfig.labels.play,
  });
  const iconSpan = createEl("span", "music-player__icon", { "aria-hidden": "true", text: "♪" });
  playBtn.appendChild(iconSpan);

  const info = createEl("div", "music-player__info");
  const titleEl = createEl("span", "music-player__title", { text: audioConfig.title });
  const subEl = createEl("span", "music-player__sub", { text: audioConfig.artist });
  const progressBar = createEl("div", "music-player__progress");
  const progressFill = createEl("div", "music-player__progress-fill");
  progressBar.appendChild(progressFill);
  info.appendChild(titleEl);
  info.appendChild(subEl);
  info.appendChild(progressBar);

  const muteBtn = createEl("button", "music-player__mute", {
    type: "button",
    "aria-label": audioConfig.labels.mute,
    text: "◉",
  });

  host.appendChild(playBtn);
  host.appendChild(info);
  host.appendChild(muteBtn);

  function updateUI() {
    host.classList.toggle("is-playing", isPlaying && !hasError);
    host.classList.toggle("is-muted", isMuted);
    host.classList.toggle("is-missing", hasError);

    if (hasError) {
      iconSpan.textContent = "✧";
      subEl.textContent = audioConfig.labels.ready;
      playBtn.setAttribute("aria-label", audioConfig.labels.missingTrack);
      return;
    }

    iconSpan.textContent = isPlaying ? "❚❚" : "▶";
    playBtn.setAttribute("aria-label", isPlaying ? audioConfig.labels.pause : audioConfig.labels.play);
    muteBtn.setAttribute("aria-label", isMuted ? audioConfig.labels.unmute : audioConfig.labels.mute);
    muteBtn.textContent = isMuted ? "○" : "◉";
  }

  function fadeVolumeTo(target, durationMs = 1200) {
    if (fadeTimer) clearInterval(fadeTimer);
    const start = audio.volume;
    const steps = 24;
    const stepMs = Math.max(20, durationMs / steps);
    let current = 0;

    fadeTimer = setInterval(() => {
      current += 1;
      const t = current / steps;
      audio.volume = Math.max(0, Math.min(1, start + (target - start) * t));
      if (current >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, stepMs);
  }

  async function playWithFade() {
    if (hasError) return;
    userPaused = false;
    try {
      audio.muted = isMuted;
      await audio.play();
      isPlaying = true;
      removeUnlockListeners();
      fadeVolumeTo(isMuted ? 0 : audioConfig.volume, audioConfig.fadeInMs || 1800);
      updateUI();
    } catch {
      // Browser blocked unmuted autoplay — start automatically on very first tap/key
      isPlaying = false;
      bindUnlockListeners();
      updateUI();
    }
  }

  function pause() {
    userPaused = true;
    removeUnlockListeners();
    audio.pause();
    isPlaying = false;
    updateUI();
  }

  function toggle() {
    if (hasError) {
      // Gentle reminder pulse so user knows where to drop their song
      host.classList.add("is-expanded");
      subEl.textContent = audioConfig.labels.missingTrack;
      setTimeout(() => {
        subEl.textContent = audioConfig.labels.ready;
      }, 2800);
      return;
    }
    if (isPlaying) pause();
    else playWithFade();
  }

  audio.addEventListener("error", () => {
    hasError = true;
    isPlaying = false;
    updateUI();
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration || !Number.isFinite(audio.duration)) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = `${pct.toFixed(1)}%`;
  });

  playBtn.addEventListener("click", toggle);
  muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    audio.muted = isMuted;
    updateUI();
  });

  // Expand briefly on hover/tap for sleek mobile ergonomics
  host.addEventListener("pointerenter", () => host.classList.add("is-expanded"));
  host.addEventListener("pointerleave", () => host.classList.remove("is-expanded"));

  updateUI();

  return { playWithFade, pause, toggle };
}
