import type {
  ContentFormat,
  InspirationExample,
  LanguageOption,
  ToneOption,
} from "./types";

export const SONG_GENRES = [
  "Synthwave",
  "Indie Folk",
  "Lo-Fi Chill",
  "Ambient Score",
  "Alt R&B",
  "Electronic",
  "Cinematic Pop",
  "Acoustic Ballad",
  "Hip-Hop / Rap",
  "Film Soundtrack",
] as const;

export const FILM_GENRES = [
  "Sci-Fi",
  "Drama",
  "Thriller",
  "Mystery",
  "Neo-Noir",
  "Horror",
  "Romance",
  "Documentary",
  "Fantasy",
  "Coming of Age",
] as const;

export const TONES: readonly ToneOption[] = [
  "Cinematic",
  "Emotional",
  "Professional",
  "Bold",
  "Minimal",
] as const;

export const LANGUAGES: readonly LanguageOption[] = [
  "English",
  "Telugu",
  "Hindi",
] as const;

export function getGenresForFormat(format: ContentFormat): readonly string[] {
  return format === "song" ? SONG_GENRES : FILM_GENRES;
}

export const INSPIRATION_EXAMPLES: InspirationExample[] = [
  {
    id: "midnight-drive",
    title: "Midnight Drive",
    subtitle: "Synthwave music",
    format: "song",
    genre: "Synthwave",
    tone: "Cinematic",
    language: "English",
    topic:
      "A late-night solo drive down a rain-slicked coastal highway in an 1980s sports car, chasing glowing amber taillights, analog synth arpeggios, and memories of a city left behind.",
    image: "/images/midnight-drive.webp",
    durationTag: "03:48",
  },
  {
    id: "the-last-signal",
    title: "The Last Signal",
    subtitle: "Sci-fi short film",
    format: "short-film",
    genre: "Sci-Fi",
    tone: "Bold",
    language: "English",
    topic:
      "A solitary technician stationed at a remote volcanic radio observatory intercepts a faint repeating transmission from deep space—one that carries a voice warning Earth not to answer back.",
    image: "/images/the-last-signal.webp",
    durationTag: "08:12",
  },
  {
    id: "wildflower",
    title: "Wildflower",
    subtitle: "Emotional indie music",
    format: "song",
    genre: "Indie Folk",
    tone: "Emotional",
    language: "English",
    topic:
      "An intimate acoustic song recorded beside a rain-streaked window at twilight, about holding onto quiet hope, healing after loss, and letting something fragile bloom again.",
    image: "/images/wildflower.webp",
    durationTag: "04:06",
  },
];
