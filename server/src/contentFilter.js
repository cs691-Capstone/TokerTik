const EXPLICIT_WORDS = [
  "fuck",
  "fucking",
  "fucker",
  "shit",
  "bullshit",
  "bitch",
  "bastard",
  "asshole",
  "dickhead",
  "piss",
  "cunt",
  "whore",
  "slut",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "rape",
  "kike",
  "spic",
  "chink",
];

const EXPLICIT_PATTERN = new RegExp(`\\b(${EXPLICIT_WORDS.join("|")})\\b`, "i");

export function containsExplicitLanguage(text) {
  return typeof text === "string" && EXPLICIT_PATTERN.test(text);
}
