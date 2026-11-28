// Best score and best distance kept in localStorage; any storage error just means no record.
import { STORAGE_KEY } from './config.js';

export function loadRecord() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return {
      score: Number(data?.score) || 0,
      metres: Number(data?.metres) || 0,
      escapes: Number(data?.escapes) || 0,
    };
  } catch {
    return { score: 0, metres: 0, escapes: 0 };
  }
}

/** Fold a finished run into the record; returns the new record and whether the score is a new best. */
export function saveRun(record, run) {
  const next = {
    score: Math.max(record.score, run.score),
    metres: Math.max(record.metres, Math.floor(run.metres)),
    escapes: record.escapes + (run.escaped ? 1 : 0),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage disabled: the record lives for this page only.
  }
  return { record: next, isBest: run.score > record.score };
}
