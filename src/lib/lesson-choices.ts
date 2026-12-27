// A stable order per saved module prevents a re-render or a page reload
// from moving the choices. This is only for presentation, not security.
function shuffle<T>(source: readonly T[], key: string) {
  const result = [...source];
  let seed = 2166136261;
  for (const c of key) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function orderLessonChoices<T extends { id: string }>(
  { options, correctId }: { options: readonly T[]; correctId: string },
  moduleKey: string,
  step: number,
) {
  const answer = options.find((option) => option.id === correctId);
  // The optional introductory question can have a different number of choices.
  if (!answer || step === 0) return shuffle(options, moduleKey + ":intro");
  const n = options.length;
  const index = step - 1;
  // Use every position once per complete group of n consecutive lessons.
  const positions = shuffle(options.map((_, i) => i), moduleKey + ":positions:" + Math.floor(index / n));
  const others = shuffle(options.filter((option) => option.id !== correctId), moduleKey + ":others:" + step);
  others.splice(positions[index % n], 0, answer);
  return others;
}
