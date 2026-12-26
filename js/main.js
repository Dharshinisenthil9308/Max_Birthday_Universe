/* ==========================================================================
   MAIN BOOTSTRAP — Wires js/config.js to every module seamlessly
   ========================================================================== */

import { CONFIG } from "./config.js";
import { createEl, qsa, setText } from "./utils/dom.js";
import { initUniverseScene } from "./scene/universe.js";
import { initMusicPlayer } from "./modules/musicPlayer.js";
import { initGallery } from "./modules/gallery.js";
import { initLetter } from "./modules/letter.js";
import { initNavigation } from "./modules/navigation.js";
import { initChoreography, launchWishingStar } from "./animations/choreography.js";

function populateStaticCopy() {
  document.title = CONFIG.meta.siteTitle;

  qsa("[data-config-text]").forEach((el) => {
    const key = el.getAttribute("data-config-text");
    if (key && CONFIG.meta[key]) {
      el.textContent = CONFIG.meta[key];
    }
  });

  // 1. Welcome
  setText("welcome-eyebrow", CONFIG.welcome.eyebrow);
  setText("welcome-title-main", CONFIG.welcome.titleMain);
  setText("welcome-title-script", CONFIG.welcome.titleScript);
  setText("welcome-subtitle", CONFIG.welcome.subtitle);
  setText("enter-btn-label", CONFIG.welcome.enterButton);
  setText("welcome-hint", CONFIG.welcome.hint);

  // 2. Magical Intro
  setText("intro-eyebrow", CONFIG.intro.eyebrow);
  setText("intro-heading", CONFIG.intro.heading);
  setText("intro-scroll-label", CONFIG.intro.scrollLabel);

  const introLinesHost = document.getElementById("intro-lines");
  if (introLinesHost) {
    CONFIG.intro.lines.forEach((line) => {
      const p = createEl("p", line.accent ? "intro-line intro-line--accent" : "intro-line", {
        text: line.text,
      });
      introLinesHost.appendChild(p);
    });
  }

  // 4. Memory Captions
  setText("memories-eyebrow", CONFIG.memories.eyebrow);
  setText("memories-heading", CONFIG.memories.heading);
  setText("memories-lead", CONFIG.memories.lead);

  const memoriesList = document.getElementById("memories-list");
  if (memoriesList) {
    CONFIG.memories.items.forEach((item) => {
      const card = createEl("article", "memory-note", {
        dataset: { accent: item.accent || "lavender" },
      });
      const top = createEl("div", "memory-note__top");
      top.appendChild(createEl("span", "memory-note__num", { text: `${item.number} ${item.motif}` }));
      top.appendChild(createEl("span", "memory-note__tag", { text: item.tag }));
      card.appendChild(top);
      card.appendChild(createEl("h3", "memory-note__title", { text: item.title }));
      card.appendChild(createEl("p", "memory-note__caption", { text: item.caption }));
      memoriesList.appendChild(card);
    });
  }

  // 6. Grand Finale
  setText("finale-eyebrow", CONFIG.finale.eyebrow);
  setText("finale-title-lead", CONFIG.finale.titleLead);
  setText("finale-title-script", CONFIG.finale.titleScript);
  setText("finale-message", CONFIG.finale.message);
  setText("make-wish-label", CONFIG.finale.wishButton);
  setText("replay-btn", CONFIG.finale.replayButton);
  setText("finale-footer", CONFIG.meta.footerNote);
}

async function bootstrap() {
  populateStaticCopy();

  // Start music player and attempt automatic playback immediately on open
  const music = initMusicPlayer(CONFIG.audio);
  music.playWithFade();

  // Build interactive golden sand gallery (prioritized!)
  const gallery = initGallery(CONFIG);

  // Build sealed birthday letter
  initLetter(CONFIG.letter);

  // Initialize Three.js dreamy twilight sky
  const universe = await initUniverseScene(CONFIG.palette);

  // Build star-dot navigation
  initNavigation(CONFIG.navigation, (sectionId) => {
    if (sectionId === "finale") {
      universe.setFinaleMode(true);
    }
  });

  // Wire welcome entry transition
  const enterBtn = document.getElementById("enter-btn");
  enterBtn?.addEventListener("click", () => {
    document.body.classList.remove("is-welcome-locked");
    universe.glideForward();
    music.playWithFade();

    const intro = document.getElementById("intro");
    if (intro) {
      intro.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // Gentle welcoming wishing star right as Max enters
    setTimeout(launchWishingStar, 380);
  });

  // Intro scroll cue
  document.getElementById("intro-scroll-cue")?.addEventListener("click", () => {
    document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Grand Finale "Make a Wish" & "Replay"
  let wishIndex = 0;
  document.getElementById("make-wish-btn")?.addEventListener("click", () => {
    universe.triggerWishBurst();
    launchWishingStar();
    const msg = CONFIG.finale.wishMessages[wishIndex % CONFIG.finale.wishMessages.length];
    wishIndex += 1;
    setText("finale-wish-echo", msg);
  });

  document.getElementById("replay-btn")?.addEventListener("click", () => {
    universe.setFinaleMode(false);
    document.getElementById("intro")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => gallery.scatterVisible(), 600);
  });

  // Wire GSAP scroll & transition choreography once deferred scripts settle
  if (document.readyState === "complete") {
    initChoreography(universe);
  } else {
    window.addEventListener("load", () => initChoreography(universe), { once: true });
  }
}

bootstrap();
