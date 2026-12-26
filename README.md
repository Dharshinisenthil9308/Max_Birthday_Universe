# A Little Universe for Max

A dreamy, cinematic, mobile-first birthday surprise website built for **Maha (Max)** with **zero build step** (pure HTML, CSS, JavaScript ES modules, Three.js, and GSAP via pinned CDN versions).

The centerpiece is the **Interactive Golden Sand Photo Particle Effect**: touch, tap, or drag across any photograph to watch it disperse into shimmering champagne-gold sand and gently flow back to reconstruct the original memory.

---

## How to Personalize Everything (in 3 Easy Steps)

All text, captions, dates, letter paragraphs, signature, music, and photo paths live inside **one file**: [`js/config.js`](./js/config.js).

### 1. Add Your 10–15 Photographs
1. Save your photos inside `assets/photos/` as `01.jpg`, `02.jpg`, … `12.jpg` (JPG, PNG, or WebP all work).
2. If your filenames are different (or you want 10–15 photos), update the `gallery.photos` array in `js/config.js`.
3. *Until a photo file is present*, an artistic twilight placeholder card renders automatically so the golden sand particle interaction works immediately.

### 2. Add Your Background Song
1. Save your MP3 inside `assets/audio/` as `birthday-theme.mp3`.
2. Update `audio.title`, `audio.artist`, or `audio.src` in `js/config.js`.
3. *Until a song is added*, the music player stays in graceful, silence-safe mode with no errors.

### 3. Edit the Letter, Captions & Signature
Open `js/config.js` and edit:
- `welcome` / `intro` / `finale` messages
- `gallery.photos` titles, dates, tags, and captions
- `memories.items` editorial notes
- `letter.paragraphs` and **`letter.signature`** (look for `[Your Name]`)

---

## Preview Locally

Because browsers restrict ES module imports over `file://`, run any tiny local static server in this folder:

```powershell
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

For free one-click hosting, upload this folder directly to **GitHub Pages**, **Netlify**, or **Vercel** (no build command needed).
