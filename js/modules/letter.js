/* ==========================================================================
   BIRTHDAY LETTER — Sealed Cream & Champagne-Gold Envelope Reveal
   ========================================================================== */

import { createEl, setText } from "../utils/dom.js";

export function initLetter(letterConfig) {
  const stage = document.getElementById("envelope-stage");
  if (!stage) return;

  setText("letter-eyebrow", letterConfig.eyebrow);
  setText("letter-heading", letterConfig.heading);

  const envelope = createEl("div", "envelope");

  // Closed envelope cover
  const cover = createEl("div", "envelope__cover");
  const flap = createEl("div", "envelope__flap", { "aria-hidden": "true" });
  const coverBody = createEl("div", "envelope__body");
  coverBody.appendChild(createEl("span", "envelope__monogram", { text: "✦ M ✦" }));
  coverBody.appendChild(createEl("p", "envelope__to", { text: letterConfig.envelopeLabel }));
  coverBody.appendChild(createEl("p", "envelope__sub", { text: letterConfig.envelopeSublabel }));

  const sealBtn = createEl("button", "wax-seal", {
    type: "button",
    "aria-label": `${letterConfig.sealText}: ${letterConfig.envelopeLabel}`,
  });
  sealBtn.appendChild(createEl("span", "wax-seal__ring", { "aria-hidden": "true" }));
  sealBtn.appendChild(createEl("span", "wax-seal__text", { text: letterConfig.sealText }));

  coverBody.appendChild(sealBtn);
  cover.appendChild(flap);
  cover.appendChild(coverBody);

  // Cream unfolded letter stationery
  const sheet = createEl("article", "letter-sheet", {
    "aria-live": "polite",
  });
  sheet.appendChild(createEl("div", "letter-sheet__corner letter-sheet__corner--tl", { "aria-hidden": "true", text: "✦" }));
  sheet.appendChild(createEl("div", "letter-sheet__corner letter-sheet__corner--br", { "aria-hidden": "true", text: "✧" }));
  sheet.appendChild(createEl("p", "letter-sheet__date", { text: letterConfig.date }));
  sheet.appendChild(createEl("h3", "letter-sheet__salutation", { text: letterConfig.salutation }));

  const bodyWrap = createEl("div", "letter-sheet__body");
  letterConfig.paragraphs.forEach((para, idx) => {
    const p = createEl("p", "letter-sheet__para", { text: para });
    p.style.setProperty("--para-index", String(idx));
    bodyWrap.appendChild(p);
  });
  sheet.appendChild(bodyWrap);

  const signWrap = createEl("div", "letter-sheet__signoff");
  signWrap.appendChild(createEl("p", "letter-sheet__closing", { text: letterConfig.closing }));
  signWrap.appendChild(createEl("p", "letter-sheet__signature", { text: letterConfig.signature }));
  if (letterConfig.postscript) {
    signWrap.appendChild(createEl("p", "letter-sheet__ps", { text: letterConfig.postscript }));
  }
  sheet.appendChild(signWrap);

  const refoldBtn = createEl("button", "letter-refold-btn", {
    type: "button",
    text: letterConfig.refoldLabel,
  });
  sheet.appendChild(refoldBtn);

  envelope.appendChild(cover);
  envelope.appendChild(sheet);
  stage.appendChild(envelope);

  function openLetter() {
    envelope.classList.add("is-opening");
    setTimeout(() => {
      envelope.classList.add("is-open");
      sheet.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 340);
  }

  function closeLetter() {
    envelope.classList.remove("is-open");
    setTimeout(() => {
      envelope.classList.remove("is-opening");
    }, 260);
  }

  sealBtn.addEventListener("click", openLetter);
  coverBody.addEventListener("click", (e) => {
    if (e.target !== sealBtn) openLetter();
  });
  refoldBtn.addEventListener("click", closeLetter);
}
