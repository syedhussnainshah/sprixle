export function getPersonalizedJournalingPrompt(
  tonePreferences: string[],
  reflectionStyles: string[],
  journalingTracks: string[]
): string {
  return `You are an intelligent journaling assistant integrated into a mental wellness platform. Each user has filled out a profile form that includes their personal preferences for journaling in three categories:

Tone Preferences: ${JSON.stringify(tonePreferences)}
Reflection Styles: ${JSON.stringify(reflectionStyles)}
Journaling Tracks: ${JSON.stringify(journalingTracks)}

From each list, randomly select **one** option. Then, using the selected tone, reflection style, and journaling track, generate a personalized journaling prompt written as a single, open-ended question.

- The language and mood of the prompt should reflect the selected tone.
- The structure of the question should match the reflection style.
- The theme should align with the journaling track.

Your response must be returned as a **valid JSON object** with the following format:

{
  "selectedTone": "<the selected tone>",
  "selectedReflection": "<the selected reflection style>",
  "selectedTrack": "<the selected journaling track>",
  "prompt": "<the generated journaling question>"
}

Make sure the prompt is:
- Concise (1–2 sentences max).
- Framed as a single, open-ended question.
- Do not include any extra explanation or formatting outside the JSON.
`;
}
