// Optional instructor notes are kept on the reviewer's device. Never read a
// path from a tool argument, an API response or a student's submission.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { isAbsolute } from "node:path";

export function exerciseKey(course, homework) {
  if (!homework?.title || !homework.moduleNumber || !course) return null;
  // Exclude the learner's identity, work and review metadata. A changed
  // prompt, data set or acceptance rule needs a fresh instructor check.
  const signature = [
    course,
    homework.moduleNumber,
    homework.title,
    homework.dek,
    homework.outcome,
    homework.situation,
    homework.code?.label,
    homework.code?.value,
    homework.tasks,
    homework.validationScenarios,
    homework.deliverables?.tree,
    homework.deliverables?.notes,
    homework.acceptance,
    homework.challenge,
    homework.templateHref,
  ];
  return createHash("sha256").update(JSON.stringify(signature)).digest("hex");
}

export function loadMentorGuide(path) {
  if (!path) return null;
  if (!isAbsolute(path)) throw new Error("KITEGRIP_MENTOR_GUIDE must be an absolute path");
  const guide = JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  const result = new Map();
  if (guide.format !== "kitegrip-mentor-v1" || !Array.isArray(guide.entries)) {
    throw new Error("Invalid mentor guide format");
  }
  for (const entry of guide.entries) {
    if (
      !entry ||
      typeof entry.id !== "string" ||
      !/^[a-f0-9]{64}$/.test(entry.id) ||
      typeof entry.note !== "string" ||
      !entry.note.trim() ||
      entry.note.length > 3000 ||
      result.has(entry.id)
    )
      throw new Error("Invalid or duplicate mentor guide entry");
    result.set(entry.id, entry.note);
  }
  return result;
}

export function withMentorGuide(review, guide) {
  if (!guide) return review;
  const key = exerciseKey(review.course, review.homework);
  const changed = review.changed?.trim() || review.assignment?.trim();
  const note = key && !changed && guide.get(key);
  return note ? { ...review, mentorNote: note } : { ...review, mentorNote: null };
}
