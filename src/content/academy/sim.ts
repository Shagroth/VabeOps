// Experiments are shipped one at a time, with their own lesson. Discrete
// experiments are enumerated on the server so no evaluator or arbitrary
// code execution from lesson content is needed in the browser.
export type Stat = [name: string, value: string];
export type Gauge = [name: string, value: number, unit?: string];
export type Visual =
  | { kind: "timeline"; unit?: string; max: number; spans: [label: string, start: number, duration: number][] }
  | { kind: "bars"; bars: Gauge[]; limit?: number }
  | { kind: "route"; steps: Stat[]; stop?: number }
  | { kind: "rank"; list: Stat[]; highlight: string[] }
  | {
      kind: "page";
      title: string;
      rows: string[];
      action: string;
      extra?: string;
      message?: string;
      disabled?: boolean;
    };
export type Outcome = {
  ok: boolean;
  report: string;
  stats: Stat[];
  visual: Visual;
};
export type Selector = [name: string, options: string[], start?: number];
type Brief = {
  title: string;
  goal: string;
  hint: string;
};
export type Scene = Brief & {
  type: "scene";
  selectors: Selector[];
  states: Outcome[];
};
export type Workshop =
  | Scene
  | (Brief &
      (
        | { type: "partition"; rows: [id: string, group: string, excerpt: string, part: number][] }
        | { type: "validator"; sentence: string; candidate: string; expected: string }
        | { type: "threshold"; data: [label: string, score: number, positive: boolean][]; miss: number; alarm: number }
        | { type: "contrast"; foreground: string; background: string }
        | { type: "retrieval"; documents: SearchDocument[]; query: string; answer: string }
        | { type: "prototype"; time: string; place: string }
      ));
export type SearchDocument = {
  id: string;
  heading: string;
  words: string;
  current: boolean;
  service: string;
  env: string;
};

export function scene(brief: Brief, selectors: Selector[], run: (...indices: number[]) => Outcome): Scene {
  const states: Outcome[] = [];
  function add(prefix: number[]) {
    const selector = selectors[prefix.length];
    if (selector) {
      selector[1].forEach((_, i) => add([...prefix, i]));
    } else {
      states.push(run(...prefix));
    }
  }
  add([]);
  return { ...brief, type: "scene", selectors, states };
}

export function selectState(scene: Scene, indices: number[]) {
  const index = scene.selectors.reduce((value, [, options], i) => value * options.length + indices[i], 0);
  return scene.states[index];
}

export function evaluateScores(data: [string, number, boolean][], threshold: number, miss: number, alarm: number) {
  const cells = { TP: 0, FP: 0, FN: 0, TN: 0 };
  const rows = data.map(([id, score, positive]) => {
    const cell = score >= threshold ? (positive ? "TP" : "FP") : positive ? "FN" : "TN";
    cells[cell]++;
    return { id, score, positive, cell };
  });
  const { TP, FP, FN } = cells;
  return { cells, rows, alerts: TP + FP, cost: FN * miss + FP * alarm };
}

export function contrastRatio(first: string, second: string) {
  function luminance(hex: string) {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const n = parseInt(hex.slice(i, i + 2), 16) / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const a = luminance(first),
    b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function validateSample(raw: string, text: string, expected: string) {
  const errors = (report: string, layer: number) => ({ ok: false, report, layer, quote: "" });
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch {
    return errors("Не удалось прочитать JSON. Проверь кавычки и запятые.", 0);
  }
  if (
    !obj ||
    typeof obj !== "object" ||
    Array.isArray(obj) ||
    Object.keys(obj).length !== 2 ||
    !["priority", "normal", "review"].includes(obj.label) ||
    typeof obj.evidence !== "string" ||
    !obj.evidence.length ||
    [...obj.evidence].length > 160
  )
    return errors("Нужны только label и evidence. Проверь метку, тип и длину цитаты.", 1);
  const quote: string = obj.evidence;
  if (!quote.trim() || !text.includes(quote)) return errors("Дословной непустой цитаты в реплике нет.", 2);
  if (obj.label !== "normal" || !quote.toLowerCase().includes(expected.toLowerCase()))
    return {
      ok: false,
      report: "Цитата настоящая. Проверь, продолжается ли сбой, и приведи фрагмент, который это показывает.",
      layer: 3,
      quote,
    };
  return {
    ok: true,
    report: "Есть точное основание для обычной очереди. Здесь смысл сверяется с эталоном одной учебной реплики.",
    layer: 4,
    quote,
  };
}

export function partitionErrors(rows: [string, string, string, number][], parts: number[]) {
  const groups = new Set<string>();
  rows.forEach(([, group], i) => {
    if (rows.some(([, g], j) => group === g && parts[i] !== parts[j])) groups.add(group);
  });
  const counts = [0, 1, 2].map((part) => parts.filter((p) => p === part).length);
  return { groups: [...groups], counts, ok: groups.size === 0 && counts.every((n) => n > 0) };
}

export function rankWords(docs: SearchDocument[], input: string, prod: boolean, current: boolean, reverse: boolean) {
  const tokenize = (s: string) => new Set(s.toLowerCase().match(/[а-яёa-z0-9]+/gu) ?? []);
  const words = tokenize(input);
  const ordered = reverse ? [...docs].reverse() : docs;
  return ordered
    .filter((d) => (!prod || d.env === "prod") && (!current || d.current))
    .map((d) => ({
      ...d,
      hits: [...tokenize(d.words)].filter((word) => words.has(word)),
    }))
    .sort((a, b) => b.hits.length - a.hits.length);
}
