const ADJECTIVES = [
  "Calm",
  "Bright",
  "Curious",
  "Steady",
  "Brave",
  "Gentle",
  "Quiet",
  "Hopeful",
  "Kind",
  "Focused",
  "Creative",
  "Patient",
  "Warm",
  "Steady",
  "Reflective",
];

const NOUNS = [
  "Explorer",
  "River",
  "Sky",
  "Trail",
  "Harbor",
  "Forest",
  "Compass",
  "Lantern",
  "Willow",
  " Summit",
  "Path",
  "Horizon",
  "Echo",
  "Aurora",
  "Ember",
];

/**
 * Deterministically generates a pseudonym from a stable identifier.
 *
 * - Uses only non-identifying adjective/noun pairs plus a 3‑digit suffix.
 * - For the same `id`, the pseudonym will always be the same.
 * - Intended for all client-facing contexts where real names must not appear.
 */
export function generatePseudonym(id: string | null | undefined): string {
  const fallback = "Explorer123";
  if (!id) return fallback;

  // Simple deterministic hash from the id
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }

  const adjective = ADJECTIVES[hash % ADJECTIVES.length];
  const noun = NOUNS[(hash >> 8) % NOUNS.length];
  const number = 100 + (hash % 900); // 100–999

  return `${adjective}${noun}${number}`.replace(/\s+/g, "");
}


