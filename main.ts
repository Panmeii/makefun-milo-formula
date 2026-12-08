// Scene-Locked: The Milo Animation Formula — make.fun entry.
// A program that writes the Milo the Orange Cat and the Rain Lantern
// animation formula to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const FORMULA =
  `MILO FORMULA — Scene-Locked. LOCK: Milo=orange tabby, green eyes, red scarf, same proportions every shot; Rain Lantern=brass, warm amber glow, never changes shape. TEMPLATE: "[Milo, orange tabby, green eyes, red scarf] + [action] + [rainy street, wet cobbles, blue-grey night] + [lantern glow amber] + cinematic, 16:9, 24fps, seed 42, same reference frame." WORKFLOW: 1) lock reference still; 2) storyboard 5 scenes; 3) generate with seed 42 + image-ref; 4) consistency pass: compare each frame to ref, regenerate drift; 5) grade + upscale. SCENES: 1 rainy street, Milo shelters; 2 lantern found, glow wakes; 3 follows light through puddles; 4 storm peaks, scarf flies, lantern steady; 5 lantern's glow warms street, Milo rests. TOOLS: image-gen + video model (seed-locked, 16:9, 24fps), DaVinci grade: teal shadows/amber highlights. SOUND: rain loop -18dB, footsteps wet cobbles, lantern hum 220Hz drone, no music until scene 5.`;

// Original verification gate: the formula must stay inside the 1-1000
// character gate as one unpadded text, and must actually carry the story
// (Milo, the Rain Lantern), the character lock, the sound design, and a
// concrete workflow/settings element a studio could follow.
export function verifyGate(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 1000) {
    problems.push(`length ${text.length} is outside 1-1000 characters`);
  }
  if (text.trim() !== text || text.trim().length === 0) {
    problems.push("text must not be blank or padded with whitespace");
  }
  if (!/Milo/.test(text)) {
    problems.push("never names Milo");
  }
  if (!/Rain Lantern/.test(text)) {
    problems.push("never names the Rain Lantern");
  }
  const lower = text.toLowerCase();
  for (const [topic, words] of [
    ["character lock", ["lock", "same proportions", "red scarf"]],
    ["sound design", ["sound", "rain", "lantern hum"]],
    ["workflow/settings", ["workflow", "seed 42", "24fps"]],
    ["scene-by-scene application", ["scenes", "rainy street", "lantern's glow"]],
  ] as const) {
    if (!words.some((w) => lower.includes(w))) {
      problems.push(`never covers ${topic}`);
    }
  }
  return problems;
}

const problems = verifyGate(FORMULA);
if (problems.length > 0) {
  for (const p of problems) console.error(`verifyGate: ${p}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, FORMULA, "utf8");

// Read-back verification: the file on disk must be byte-identical to the
// formula that passed the gate, and still pass the gate when re-read —
// a truncated or re-encoded write must fail loudly instead of shipping.
const onDisk = readFileSync(outPath, "utf8");
if (onDisk !== FORMULA) {
  console.error("read-back: entry.txt on disk differs from FORMULA");
  process.exit(1);
}
const diskProblems = verifyGate(onDisk);
if (diskProblems.length > 0) {
  for (const p of diskProblems) console.error(`read-back verifyGate: ${p}`);
  process.exit(1);
}
console.log(FORMULA);
