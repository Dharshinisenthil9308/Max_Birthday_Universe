/* ==========================================================================
   CONFIG — SINGLE SOURCE OF TRUTH
   Edit ALL text, dates, captions, letter content, music & photo paths here.
   No other file needs to be changed when personalizing Maha's (Max's) gift!
   ========================================================================== */

export const CONFIG = {
  meta: {
    siteTitle: "A Little Universe for Max",
    birthdayPerson: "Maha",
    nickname: "Max",
    brandWhisper: "For Max ✦",
    footerNote: "Crafted with stardust & love for Maha (Max)",
  },

  /* Palette mirrored for Three.js & golden sand particle shimmer */
  palette: {
    lavender: "#D8CCF2",
    blush: "#F7C6D4",
    cream: "#FFF8F0",
    peach: "#FAD6BF",
    gold: "#E6C687",
    goldBright: "#F5E1B0",
    goldDeep: "#C59C57",
    skyTop: "#1C152D",
    skyMid: "#2A1E42",
  },

  /* Navigation dots (order matches sections in index.html) */
  navigation: [
    { id: "welcome", label: "Welcome" },
    { id: "intro", label: "Begin" },
    { id: "gallery", label: "Memories" },
    { id: "memories", label: "Moments" },
    { id: "letter", label: "Letter" },
    { id: "finale", label: "Finale" },
  ],

  /* Background Music — drop your MP3 into assets/audio/ with the file name in `src` */
  audio: {
    enabled: true,
    src: "./assets/audio/birthday-theme.mp3",
    title: "Max's Birthday Melody", // Change to your song's title
    artist: "A special song for Maha",
    volume: 0.45,
    fadeInMs: 1800,
    labels: {
      play: "Play music",
      pause: "Pause music",
      mute: "Mute",
      unmute: "Unmute",
      missingTrack: "Add birthday-theme.mp3 in assets/audio/",
      ready: "Ambient silence-safe mode",
    },
  },

  /* Golden sand particle settings (tweak feel effortlessly) */
  sandEffect: {
    autoReconstructDelayMs: 950, // Brief magical hover before grains flow home
    cardMaxParticles: 1150,      // Smooth on phones in grid view
    lightboxMaxParticles: 3400,  // Extra-rich detail when opened full size
    desktopLightboxParticles: 5200,
    shimmerRatio: 0.24,          // Portion of extra-bright champagne gold grains
  },

  /* 1. Welcome Screen */
  welcome: {
    eyebrow: "A birthday constellation made just for you",
    titleMain: "A Little Universe",
    titleScript: "for Max",
    subtitle:
      "For Maha — the quiet magic, the warm laughter, and the softest light in every room you walk into.",
    enterButton: "Enter Max's Universe",
    hint: "Best experienced with sound on · Touch the photographs inside",
  },

  /* 2. Magical Intro */
  intro: {
    eyebrow: "Chapter One · Beneath a Lavender Sky",
    heading: "Some people feel like home, even in the middle of the stars.",
    lines: [
      {
        text: "Tonight, the moon stayed up a little longer, the dust turned to champagne gold, and every gentle memory gathered in one quiet sky.",
        accent: false,
      },
      {
        text: "Here are little pieces of you, Maha — caught like golden sand between moments, waiting for your fingertips to scatter and bring them back to life.",
        accent: true,
      },
      {
        text: "Take your time, Max. This whole sky belongs to you.",
        accent: false,
      },
    ],
    scrollLabel: "Step into the memories",
  },

  /* 3. Interactive Golden Sand Photo Gallery
     Photos appear in the order listed below. To reorder, move a whole { } block.
     Save photos in `assets/photos/`; each `src` must match its file name. */
  gallery: {
    eyebrow: "Chapter Two · Touched by Golden Sand",
    heading: "Scattered Like Stardust, Remembered by Heart",
    lead: "Every memory here is painted in drifting golden sand. Touch any photograph to scatter it into shimmering dust, then watch it gently find its way back.",
    sandTip: "Tap or drag across a photo to scatter its golden sand · Open one for the full magic",
    filters: {
      all: "All 15 Memories",
      featured: "Starred Favorites",
      scatterAll: "Scatter Sky",
    },
    lightbox: {
      scatterLabel: "Scatter into Gold",
      reformLabel: "Reconstruct",
      hint: "Swipe or drag across the photo · Tap to ripple",
    },
    photos: [
      /* — Where it started, and the squad — */
      {
        id: "mem-01",
        src: "./assets/photos/01.jpg",
        alt: "School uniform throwback group photo with Maha and friends",
        title: "Where It All Began",
        date: "Memory 01",
        tag: "Throwback",
        caption: "School uniforms, messy hallways, and a friendship that stayed golden through every chapter.",
        featured: true,
        theme: "goldMoon",
      },
      {
        id: "mem-02",
        src: "./assets/photos/02.jpg",
        alt: "Forest trip photo with Maha and friends making heart hands and peace signs",
        title: "Green Trees & Loud Laughs",
        date: "Memory 02",
        tag: "Trip Day",
        caption: "Heart hands, peace signs, cool forest air, and not a single worry under those tall trees.",
        featured: true,
        theme: "lavenderSky",
      },
      {
        id: "mem-03",
        src: "./assets/photos/03.jpg",
        alt: "Group selfie with everyone flashing peace signs indoors",
        title: "Our Chaos, Our Peace",
        date: "Memory 03",
        tag: "Squad",
        caption: "Too many peace signs, too much noise, and the comfort of having your people right beside you.",
        featured: false,
        theme: "peachHorizon",
      },
      {
        id: "mem-04",
        src: "./assets/photos/04.jpg",
        alt: "Temple courtyard group selfie sitting together",
        title: "Calm Mornings Together",
        date: "Memory 04",
        tag: "Serenity",
        caption: "Quiet smiles in the temple courtyard, and a little wish that every good thing finds you, Max.",
        featured: true,
        theme: "blushBloom",
      },

      /* — Closer moments — */
      {
        id: "mem-06",
        src: "./assets/photos/06.jpg",
        alt: "Warm best friend hug selfie smiling brightly",
        title: "Always Your Safe Corner",
        date: "Memory 05",
        tag: "Warmth",
        caption: "Some hugs say more than a thousand birthday paragraphs ever could.",
        featured: true,
        theme: "blushStars",
      },
      {
        id: "mem-07",
        src: "./assets/photos/07.jpg",
        alt: "Close-up two-friend selfie smiling together",
        title: "Little Everyday Joy",
        date: "Memory 06",
        tag: "Friendship",
        caption: "Unplanned selfies, soft grins, and the simple comfort of you making life lighter.",
        featured: false,
        theme: "creamGold",
      },
      {
        id: "mem-08",
        src: "./assets/photos/08.jpg",
        alt: "Sunny outdoor trio selfie with peace sign",
        title: "Chasing Blue Skies",
        date: "Memory 07",
        tag: "Sunshine",
        caption: "Bright sun, windy hair, and smiles that turned an ordinary walk into a core memory.",
        featured: false,
        theme: "starlight",
      },

      /* — The funny ones — */
      {
        id: "mem-05",
        src: "./assets/photos/05.jpg",
        alt: "Funny outdoor group selfie on 20 December 2026",
        title: "No Filter Needed",
        date: "20 Dec 2026",
        tag: "Candid",
        caption: "The best faces always happen two seconds before anyone says ready.",
        featured: false,
        theme: "roseDusk",
      },
      {
        id: "mem-12",
        src: "./assets/photos/12.jpg",
        alt: "Playful close-up eyes peeking into the camera",
        title: "Those Sneaky Eyes",
        date: "Memory 08",
        tag: "Playful",
        caption: "Just peeking in to remind everyone who owns the funniest camera roll moments.",
        featured: false,
        theme: "moonClouds",
      },
      {
        id: "mem-13",
        src: "./assets/photos/13.jpg",
        alt: "Funny WhatsApp video note screenshot labeled Tony look",
        title: "The Iconic Tony Look",
        date: "Inside Joke",
        tag: "Iconic",
        caption: "A legendary WhatsApp moment that belongs in a museum.",
        featured: false,
        theme: "goldMoon",
      },

      /* — Just Max, then the big milestone — */
      {
        id: "mem-10",
        src: "./assets/photos/10.jpg",
        alt: "Maha smiling warmly with a cute orange cat",
        title: "Pure Wholesome Energy",
        date: "Memory 09",
        tag: "Adorable",
        caption: "One bright smile and one tiny orange cat. Happiness really can be this simple.",
        featured: true,
        theme: "peachHorizon",
      },
      {
        id: "mem-11",
        src: "./assets/photos/11.jpg",
        alt: "Candid laughing moment on the couch with ice cream",
        title: "Ice Cream & Real Laughs",
        date: "Memory 10",
        tag: "Joy",
        caption: "Melting ice cream, a vintage radio, and laughter you can almost hear through the photo.",
        featured: false,
        theme: "butterflyMist",
      },
      {
        id: "mem-09",
        src: "./assets/photos/09.jpg",
        alt: "Late night iced coffee moment with warm red neon glow",
        title: "Midnight Conversations",
        date: "Memory 11",
        tag: "Cinematic",
        caption: "Iced coffee, glowing lights, and late-night dreams. The softest main-character energy.",
        featured: true,
        theme: "lilacGlow",
      },
      {
        id: "mem-14",
        src: "./assets/photos/14.jpg",
        alt: "Celebration poster for Maha clearing CA Foundation on 6 Nov 2026",
        title: "Cleared CA Foundation!",
        date: "06 Nov 2026",
        tag: "Milestone",
        caption: "One giant step closer to your CA dream. Watching your hard work shine made us so proud of you, Maha.",
        featured: true,
        theme: "finaleLantern",
      },
      {
        id: "mem-15",
        src: "./assets/photos/15.jpg",
        alt: "Portrait of Maha with soft rainbow light leaks and jhumka earrings",
        title: "Prism & Moonlight",
        date: "Memory 15",
        tag: "Grace",
        caption: "Soft twilight purple, little rainbow sparkles, and that calm, timeless glow that belongs only to you, Max.",
        featured: true,
        theme: "lavenderSky",
      },
    ],
  },

  /* 4. Editorial Memory Captions */
  memories: {
    eyebrow: "Chapter Three · Things Written in Stardust",
    heading: "Little Truths About You, Max",
    lead: "If your universe had constellations named after everything that makes you unforgettable, this is what the star map would say.",
    items: [
      {
        number: "01",
        motif: "✦",
        title: "The Way You Make Space Feel Safe",
        caption:
          "Around you, conversations soften, shoulders drop, and silence stops feeling awkward. You have a rare gift for turning moments into sanctuary.",
        tag: "Quiet Magic",
        accent: "lavender",
      },
      {
        number: "02",
        motif: "☽",
        title: "Soft Heart, Radiant Strength",
        caption:
          "You care deeply without losing your grace. Even on days that test you, there's a moonlit steadiness about you that inspires everyone lucky enough to know you.",
        tag: "Moonlit Grace",
        accent: "gold",
      },
      {
        number: "03",
        motif: "✧",
        title: "A Thousand Small Sparkles",
        caption:
          "It's in the little jokes, the thoughtful check-ins, the playlists, the eyes that light up over tiny details — the magic you leave behind without even trying.",
        tag: "Everyday Wonder",
        accent: "blush",
      },
      {
        number: "04",
        motif: "🦋",
        title: "Still Becoming Someone Extraordinary",
        caption:
          "Every year adds another gentle layer to your story. May this new orbit bring open skies, soft mornings, loud laughter, and dreams that land right in your hands.",
        tag: "New Chapter",
        accent: "peach",
      },
    ],
  },

  /* 5. Personalized Birthday Letter (sealed cream & gold envelope) */
  letter: {
    eyebrow: "Chapter Four · Sealed in Champagne Gold",
    heading: "A Letter for Your New Year",
    envelopeLabel: "For Maha (Max)",
    envelopeSublabel: "Tap the wax seal to unfold your letter",
    sealText: "Open",
    date: "On Your Birthday · Under the Lavender Sky",
    salutation: "Dearest Maha (Max),",
    paragraphs: [
      "Happy birthday to one of the gentlest, brightest souls in this entire sky. I wanted to give you something that couldn't fade or sit forgotten in a drawer — a little universe made only for you, filled with soft light, warm memories, and golden sand that always finds its way back home.",
      "Just like those photographs above, life scatters us into busy days, changing seasons, and unexpected winds. Yet every single time I pause and remember you, everything drifts gracefully back into focus — your kindness, your laugh, the calm beauty of who you are.",
      "Thank you for being yourself so completely. Thank you for the little moments that turned into lasting keepsakes, for the warmth you bring into ordinary days, and for quietly reminding the people around you that gentle hearts are the strongest kind.",
      "This year, I wish for mornings drenched in peach sunlight, nights peaceful enough to hear your own heart smiling, dreams that bloom right on time, and love that arrives softly and stays faithfully. Never forget how deeply appreciated you are — today and in every quiet tomorrow.",
    ],
    closing: "Always cheering for you under the same moon,",
    signature: "With all my love, Dharsh",
    postscript: "P.S. Don't forget to make a wish in the finale below ✦",
    refoldLabel: "Fold letter back into envelope",
  },

  /* 6. Grand Finale */
  finale: {
    eyebrow: "Final Chapter · Into Your Brightest Year",
    titleLead: "Happy Birthday,",
    titleScript: "Dearest Max",
    message:
      "May every wish you whisper tonight float upward like golden dust, catch the light of a pastel sky, and return to you as a hundred beautiful beginnings.",
    wishButton: "Make a Wish",
    replayButton: "Walk Through the Stars Again",
    wishMessages: [
      "A golden star just drifted upward with your wish — keep it close, Max ✦",
      "The lavender sky heard you. May this year unfold even softer than you imagined ☽",
      "Wish released into the twilight. Something lovely is already on its way to you ✧",
      "A butterfly of champagne light carried your wish beyond the moon ✦",
    ],
  },
};