import type { CourseContent } from "../course-catalog.ts";
import { COURSE_LIST, type CourseKey } from "../course-list.ts";
import type { LessonDiagram, PrototypeStep } from "../demo-course-program.ts";
import { references } from "./references.ts";

type Label = [name: string, detail: string];
type Minutes = [min: number, max: number];
type Options = [string, string, string];
type Concept = {
  tab: string;
  title: string;
  lead: string;
  minutes: number;
  text: [string, string, ...string[]];
  diagram: LessonDiagram;
  notes: [Label, Label, ...Label[]];
  example: [filename: string, contents: string];
  question: [prompt: string, options: Options, answer: 0 | 1 | 2, explanation: string, hint: string];
  read?: (keyof typeof references)[];
};
type Field = [label: string, prompt: string, example: string];
type Unit = {
  course: Exclude<CourseKey, "ENGINEERS" | "FIRST_FLIGHT">;
  number: 1 | 2 | 3 | 4 | 5;
  slug: string;
  title: string;
  short: string;
  dek: string;
  result: string;
  intro: {
    title: string;
    scene: string;
    brief: [string, string, ...string[]];
    route: [Label, Label, Label];
    evidence: [heading: string, document: string, tags: string[]];
  };
  lessons: [Concept, Concept, Concept, Concept];
  lab: {
    title: string;
    task: string;
    artifact: string;
    fields: [Field, Field, Field, Field, Field];
    rubric: [string, string, string, ...string[]];
    next: string;
  };
  assignment: {
    title: string;
    short: string;
    dek: string;
    outcome: string;
    minutes: Minutes;
    situation: string[];
    data: Label;
    kit?: string;
    tasks: string[];
    tests: string[];
    files: string;
    notes: string[];
    accept: string[];
    challenge: string;
  };
};

export function flow(title: string, nodes: Label[], caption: string, loop?: string): LessonDiagram {
  return {
    kind: "flow",
    title,
    caption,
    loop,
    nodes: nodes.map(([label, note], i) => ({
      label,
      note,
      tone: i === 0 ? "plain" : i === nodes.length - 1 ? "ink" : "sky",
    })),
  };
}
export function stack(title: string, layers: Label[], caption: string): LessonDiagram {
  return {
    kind: "stack",
    title,
    caption,
    layers: layers.map(([label, note], i) => ({
      label,
      note,
      tone: i === 0 ? "sky" : i === layers.length - 1 ? "ink" : "plain",
    })),
  };
}
export function compare(
  title: string,
  left: [string, ...string[]],
  right: [string, ...string[]],
  caption: string,
): LessonDiagram {
  return {
    kind: "compare",
    title,
    caption,
    columns: [
      { label: left[0], points: left.slice(1) },
      { label: right[0], points: right.slice(1), tone: "ink" },
    ],
  };
}
export function scale(title: string, from: string, to: string, stops: Label[], caption: string): LessonDiagram {
  return { kind: "scale", title, from, to, caption, stops: stops.map(([label, note]) => ({ label, note })) };
}

const digits = (n: number) => String(n).padStart(2, "0");
function notes(pairs: Label[]) {
  return pairs.map(([title, body], i) => ({ number: digits(i + 1), title, body }));
}

function conceptStep(lesson: Concept, i: number): PrototypeStep {
  const index = digits(i + 1);
  const [label, code] = lesson.example;
  const [prompt, choices, answer, success, retry] = lesson.question;
  return {
    id: `lesson-${index}`,
    index,
    label: lesson.tab,
    short: lesson.tab,
    kicker: `${index} / ${lesson.tab}`,
    title: lesson.title,
    lead: lesson.lead,
    minutes: lesson.minutes,
    theory: lesson.text,
    diagram: lesson.diagram,
    notes: notes(lesson.notes),
    examples: [{ label, code }],
    checkpoint: {
      prompt,
      options: choices.map((label, j) => ({ id: String(j), label })),
      correctId: String(answer),
      success,
      retry,
    },
    references: lesson.read?.map((key) => references[key]),
  };
}

// Use the same seven-step flow and submission model as existing enrollments.
// Only the short summary is safe to expose for closed modules.
export function unit(input: Unit): CourseContent {
  const { intro, lab, assignment: work, number } = input;
  const course = COURSE_LIST[input.course];
  const steps: PrototypeStep[] = [
    {
      id: "intro",
      index: "00",
      label: "Ситуация",
      short: "Старт",
      kicker: "Погружение",
      title: intro.title,
      lead: intro.scene,
      minutes: 5,
      notes: notes(intro.route),
      theory: intro.brief,
      caseStudy: {
        label: "Из материалов дела",
        title: intro.evidence[0],
        body: intro.evidence[1],
        signals: intro.evidence[2],
      },
    },
    ...input.lessons.map(conceptStep),
    {
      id: "lab",
      index: "05",
      label: "Лаборатория",
      short: "Практика",
      kicker: "Своими руками",
      title: lab.title,
      lead: lab.task,
      minutes: 20,
      notes: [],
    },
    {
      id: "artifact",
      index: "06",
      label: "Результат",
      short: "Итог",
      kicker: "Самопроверка",
      title: lab.artifact,
      lead: lab.next,
      minutes: 5,
      notes: [],
    },
  ];
  const minutes = steps.reduce((sum, step) => sum + step.minutes, 0);
  const summary = {
    number,
    eyebrow: `Модуль ${digits(number)} · ${course.title}`,
    title: input.title,
    shortTitle: input.short,
    dek: input.dek,
    result: input.result,
    artifactName: lab.artifact,
    guidedMinutes: [minutes, minutes + 20] as Minutes,
    practiceMinutes: work.minutes,
  };
  return {
    summary,
    prototype: {
      ...summary,
      steps,
      slug: input.slug,
      coursePath: course.path,
      storageKey: `kitegrip-${course.art}-${number}-v1`,
      artifactFile: `${course.art}-${digits(number)}-${input.slug}.md`,
      labTitle: lab.title,
      labLead: lab.task,
      labKicker: "05 / Практическая работа",
      artifactKicker: "06 / Результат",
      artifactLead:
        "Проверь свой черновик по критериям. Сохрани его, а затем выполни самостоятельное задание под уроком.",
      flowNote: `Результат модуля — ${input.result}.`,
      reflectionPrompt: lab.next,
      rubric: lab.rubric,
      labFields: lab.fields.map(([label, prompt, example], i) => ({
        key: "field-" + i,
        label,
        prompt,
        placeholder: "Запиши решение и его обоснование…",
        example,
      })),
    },
    homework: {
      moduleNumber: number,
      templateHref: work.kit,
      title: work.title,
      shortTitle: work.short,
      dek: work.dek,
      outcome: work.outcome,
      estimatedMinutes: work.minutes,
      situation: work.situation,
      code: { label: work.data[0], value: work.data[1] },
      tasks: work.tasks,
      validationScenarios: work.tests,
      deliverables: { tree: work.files, notes: work.notes },
      acceptance: work.accept,
      challenge: work.challenge,
    },
  };
}
