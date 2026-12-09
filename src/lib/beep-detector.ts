/**
 * Finds computer beeps in a loudness envelope recorded from the microphone.
 * Pure logic so it can be tested without audio hardware.
 */

export type BeepKind = "curto" | "longo";

export type Beep = { startMs: number; durationMs: number; kind: BeepKind };

export type BeepAnalysis = {
  beeps: Beep[];
  /** Beeps split wherever the PC paused between them. */
  groups: BeepKind[][];
  /** True when the same group was heard more than once in a row. */
  repeats: boolean;
};

/** Loudness must rise this far (0-255 scale) above the room noise to count as a beep. */
export const MIN_RISE = 40;
/** Shorter sounds are clicks, not beeps. */
export const MIN_BEEP_MS = 60;
/** A beep at least this long is a "long" beep. */
export const LONG_BEEP_MS = 450;
/** Silence at least this long separates two groups of beeps. */
export const GROUP_PAUSE_MS = 1000;
/** Dips shorter than this inside a beep are ignored. */
const BRIDGE_GAP_MS = 40;

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))));
  return sorted[index] ?? 0;
}

export function analyzeBeeps(levels: number[], frameMs: number): BeepAnalysis {
  const empty: BeepAnalysis = { beeps: [], groups: [], repeats: false };
  if (levels.length === 0 || frameMs <= 0) return empty;

  const sorted = [...levels].sort((a, b) => a - b);
  const floor = percentile(sorted, 0.1);
  const peak = percentile(sorted, 1);
  if (peak - floor < MIN_RISE) return empty;
  const threshold = floor + (peak - floor) * 0.5;

  // Runs of frames above the threshold, as [startFrame, endFrameExclusive].
  const runs: [number, number][] = [];
  let runStart = -1;
  levels.forEach((level, i) => {
    const on = level >= threshold;
    if (on && runStart < 0) runStart = i;
    if (!on && runStart >= 0) {
      runs.push([runStart, i]);
      runStart = -1;
    }
  });
  if (runStart >= 0) runs.push([runStart, levels.length]);

  const merged: [number, number][] = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && (run[0] - last[1]) * frameMs <= BRIDGE_GAP_MS) last[1] = run[1];
    else merged.push([run[0], run[1]]);
  }

  const beeps: Beep[] = merged
    .map(([start, end]) => ({ startMs: start * frameMs, durationMs: (end - start) * frameMs }))
    .filter((b) => b.durationMs >= MIN_BEEP_MS)
    .map((b) => ({ ...b, kind: b.durationMs >= LONG_BEEP_MS ? ("longo" as const) : ("curto" as const) }));

  const groups: BeepKind[][] = [];
  let previousEnd = -Infinity;
  for (const beep of beeps) {
    const current = groups[groups.length - 1];
    if (!current || beep.startMs - previousEnd >= GROUP_PAUSE_MS) groups.push([beep.kind]);
    else current.push(beep.kind);
    previousEnd = beep.startMs + beep.durationMs;
  }

  const first = groups[0]?.join(",");
  const repeats = groups.length > 1 && groups.every((g) => g.join(",") === first);
  return { beeps, groups, repeats };
}

function describeGroup(group: BeepKind[]): string {
  const pieces: string[] = [];
  let i = 0;
  while (i < group.length) {
    const kind = group[i];
    let count = 0;
    while (i < group.length && group[i] === kind) {
      count++;
      i++;
    }
    pieces.push(count === 1 ? `1 bip ${kind}` : `${count} bips ${kind}s`);
  }
  return pieces.join(", depois ");
}

/** Plain-Portuguese summary such as "1 bip longo, depois 2 bips curtos (o padrão se repete)". */
export function describeBeeps(analysis: BeepAnalysis): string {
  const first = analysis.groups[0];
  if (!first) return "Nenhum bip detectado";
  if (analysis.repeats) return `${describeGroup(first)} (o padrão se repete)`;
  return analysis.groups.map(describeGroup).join(" — pausa — ");
}
