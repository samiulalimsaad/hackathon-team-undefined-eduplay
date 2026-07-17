/**
 * Defense-in-depth keyword filter for AI-generated career suggestions.
 * Primary content-scope enforcement lives in the generation prompts
 * (generateCareerItemSuggestions.ts / generateCareerSubtopicSuggestions.ts);
 * this is a static, hand-maintained denylist applied as a last-resort
 * server-side check in case the model ignores those instructions.
 */

const SEXUAL_KEYWORDS = [
  "sex",
  "sexual",
  "sexy",
  "porn",
  "pornography",
  "nude",
  "nudity",
  "erotic",
  "fetish",
  "orgasm",
  "masturbat(?:e|ion)",
  "prostitut(?:e|ion)",
  "escort service",
  "onlyfans",
  "hentai",
  "strip club",
  "stripper",
];

const RELIGIOUS_KEYWORDS = [
  "god",
  "allah",
  "jesus",
  "christ",
  "christian",
  "christianity",
  "muslim",
  "islam",
  "islamic",
  "hindu",
  "hinduism",
  "buddhist",
  "buddhism",
  "jew",
  "jewish",
  "judaism",
  "church",
  "mosque",
  "temple",
  "synagogue",
  "bible",
  "quran",
  "koran",
  "torah",
  "priest",
  "imam",
  "rabbi",
  "pastor",
  "pope",
  "prophet",
  "atheis(?:t|m)",
  "prayer",
  "worship",
  "scripture",
  "religion",
  "religious",
];

const POLITICAL_KEYWORDS = [
  "politic(?:s|al)",
  "political party",
  "election",
  "president",
  "senator",
  "congress",
  "parliament",
  "democrat",
  "republican",
  "communis(?:t|m)",
  "socialis(?:t|m)",
  "capitalis(?:t|m)",
  "fascis(?:t|m)",
  "left-?wing",
  "right-?wing",
  "liberal party",
  "conservative party",
  "government policy",
  "propaganda",
  "regime",
  "dictator",
  "coup",
  "protest movement",
  "activist",
  "activism",
  "campaign trail",
];

const ALL_KEYWORDS = [
  ...SEXUAL_KEYWORDS,
  ...RELIGIOUS_KEYWORDS,
  ...POLITICAL_KEYWORDS,
];

const DENYLIST_REGEXES = ALL_KEYWORDS.map(
  (kw) => new RegExp(`\\b${kw}\\b`, "i"),
);

/**
 * Returns true if `text` contains any disallowed sexual, religious, or
 * political keyword (case-insensitive, whole-word match).
 */
export function isDisallowedCareerText(text: string): boolean {
  if (!text) return false;
  return DENYLIST_REGEXES.some((re) => re.test(text));
}
