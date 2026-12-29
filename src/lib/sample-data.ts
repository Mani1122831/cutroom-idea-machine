import type { GeneratedContent, GenerateRequest } from "./types";

function normalizeHashtag(tag: string): string {
  const cleaned = tag.replace(/[^a-zA-Z0-9_\u0C00-\u0C7F\u0900-\u097F]/g, "");
  return cleaned ? `#${cleaned}` : "#Cutroom";
}

export function buildSampleResponse(req: GenerateRequest): GeneratedContent {
  const lower = req.topic.toLowerCase();

  if (lower.includes("midnight drive") || (req.format === "song" && req.genre === "Synthwave")) {
    return {
      titles: [
        "Midnight Drive — Outrun Synthwave Official Visual | 4K",
        "Rain on the Windshield: Midnight Drive (Analog Synthwave)",
        "Midnight Drive | Late Night Coastal Highway Synth Music",
        "Chasing Amber Taillights — Midnight Drive [Retrowave]",
        "MIDNIGHT DRIVE (Official Audio) — Nocturnal Synthwave Mix",
      ],
      description: `Turn the headlights on and leave the noise behind.\n\n"Midnight Drive" is a nocturnal ${req.genre.toLowerCase()} piece built around warm analog arpeggios, rain-soaked atmosphere, and the quiet pull of an empty coastal highway at 2:00 AM.\n\nCrafted for late-night drives, focused studio sessions, and anyone who finds peace between sodium streetlights and distant city skylines.\n\n00:00 — Rain & Ignition\n00:42 — First Arpeggio\n01:36 — Coastal Highway\n02:48 — Last Exit (Outro)\n\nHeadphones recommended. Subscribe to CUTROOM for original AI film scores, synth visuals, and studio experiments.\n\n[Sample Mode preview — connect a valid GEMINI_API_KEY for live Gemini generation.]`,
      hashtags: [
        "#MidnightDrive",
        "#Synthwave",
        "#Retrowave",
        "#NightDriveMusic",
        "#AnalogSynth",
        "#Outrun",
        "#LateNightVibes",
        "#CinematicMusic",
        "#ElectronicMusic",
        "#NeonNoir",
        "#ChillSynth",
        "#MusicVideo",
        "#CutroomStudio",
      ],
    };
  }

  if (lower.includes("last signal") || (req.format === "short-film" && req.genre === "Sci-Fi")) {
    return {
      titles: [
        "THE LAST SIGNAL | Award-Worthy Sci-Fi Short Film (4K)",
        "Don't Answer Back — THE LAST SIGNAL (Short Film)",
        "A Lone Technician Receives a Warning From Deep Space",
        "THE LAST SIGNAL | Official AI Sci-Fi Short | CUTROOM",
        "We Heard Something in the Static — Sci-Fi Short Film",
      ],
      description: `For 1,142 nights, the dish listened to nothing but static.\nThen it heard a warning.\n\nSet on a windswept volcanic ridge, "The Last Signal" follows a solitary radio observatory technician who intercepts a faint repeating transmission from beyond the Kuiper Belt—only to realize the message isn't asking for contact. It's begging for silence.\n\nWatch in fullscreen with headphones for the full spatial soundscape.\n\nA ${req.tone.toLowerCase()} ${req.genre.toLowerCase()} short film produced inside CUTROOM.\n\nWhat would you do at the console—transmit, or pull the plug? Share your theory in the comments.\n\n[Sample Mode preview — connect a valid GEMINI_API_KEY for live Gemini generation.]`,
      hashtags: [
        "#TheLastSignal",
        "#SciFiShortFilm",
        "#ShortFilm",
        "#AIFilm",
        "#ScienceFiction",
        "#IndieCinema",
        "#CinematicShort",
        "#SpaceMystery",
        "#DeepSpace",
        "#FilmMaking",
        "#4KShortFilm",
        "#VisualStorytelling",
        "#Cutroom",
      ],
    };
  }

  if (lower.includes("wildflower") || (req.format === "song" && req.genre === "Indie Folk")) {
    return {
      titles: [
        "Wildflower — Acoustic Indie Session (Official Video)",
        "Recorded by a Rainy Window: Wildflower | Indie Folk",
        "Wildflower | An Emotional Song About Starting Over",
        "Still It Blooms — Wildflower (Intimate Acoustic Live)",
        "WILDFLOWER — Original Indie Ballad [Lyrics & Visuals]",
      ],
      description: `Some songs are written to be shouted. Others are whispered beside a rain-streaked window at dusk.\n\n"Wildflower" is an intimate ${req.genre.toLowerCase()} track about quiet grief, patience, and the small fragile moments that help us begin again. Recorded with stripped-back acoustic guitar, room reverb, and natural evening rain.\n\nListen when you need a slow breath at the end of a heavy day.\n\nIf this song met you where you are, leave a comment or share it with someone who could use a little warmth tonight.\n\n[Sample Mode preview — connect a valid GEMINI_API_KEY for live Gemini generation.]`,
      hashtags: [
        "#Wildflower",
        "#IndieFolk",
        "#AcousticMusic",
        "#EmotionalSong",
        "#RainyDayMusic",
        "#IndieArtist",
        "#SingerSongwriter",
        "#OriginalSong",
        "#HealingMusic",
        "#TwilightVibes",
        "#IntimateSession",
        "#MusicStorytelling",
        "#CutroomStudio",
      ],
    };
  }

  const label = req.format === "song" ? "Original Music" : "Short Film";
  const subject = req.topic.split(/[.,!?]/)[0].trim().slice(0, 48) || "Untitled Concept";
  const formattedSubject = subject.charAt(0).toUpperCase() + subject.slice(1);
  const genreTag = normalizeHashtag(req.genre);
  const toneTag = normalizeHashtag(req.tone);
  const formatTag = req.format === "song" ? "#OriginalMusic" : "#ShortFilm";

  return {
    titles: [
      `${formattedSubject} | ${req.tone} ${req.genre} ${label} (4K)`,
      `Inside the Story: ${formattedSubject} — Official Release`,
      `${formattedSubject} — A ${req.genre} Experience | CUTROOM`,
      `Why Everyone Is Talking About "${formattedSubject}"`,
      `${formattedSubject} (${req.language}) — Official ${label}`,
    ],
    description: `Step into the world of "${formattedSubject}" — a ${req.tone.toLowerCase()} ${req.genre.toLowerCase()} ${req.format === "song" ? "track" : "short film"} created for ${req.language} audiences.\n\nConcept: ${req.topic.trim()}\n\nDesigned with studio-grade pacing, atmosphere, and emotional clarity, this release invites viewers to slow down, turn up the volume, and experience every frame.\n\nSubscribe to CUTROOM for more original AI cinema, music experiments, and creative breakdowns. Tell us your favorite moment in the comments below.\n\n[Sample Mode preview — connect a valid GEMINI_API_KEY for live Gemini generation.]`,
    hashtags: [
      genreTag,
      toneTag,
      formatTag,
      normalizeHashtag(req.language),
      "#Cutroom",
      "#CutroomStudio",
      "#YouTubeCreators",
      "#VisualStorytelling",
      "#CreativeStudio",
      "#CinematicVibes",
      "#IndieCreators",
      req.format === "song" ? "#NewMusic" : "#IndieFilm",
      req.format === "song" ? "#MusicVideo" : "#4KShortFilm",
    ],
  };
}
