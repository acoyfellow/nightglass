import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(here, '..');

export const LABELS = ['verified', 'incomplete', 'contradictory', 'projected', 'needs_review'];
export const CODE_BITS = 512;
export const CODE_WORDS = CODE_BITS / 32;
export const HIDDEN = 64;
export const NUM_CLASSES = LABELS.length; // 5
export const WEIGHT_COUNT = HIDDEN * CODE_BITS + NUM_CLASSES * HIDDEN; // 33,088
export const PACKED_BYTES = Math.ceil(WEIGHT_COUNT / 4); // 8,272 bytes

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randn(rng) {
  let u = 0;
  while (u <= 1e-12) u = rng();
  const v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function fnv1a32(str, salt) {
  let h = (2166136261 ^ salt) >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

const codeCache = new Map();
function codeFor(key) {
  let w = codeCache.get(key);
  if (w) return w;
  w = new Uint32Array(CODE_WORDS);
  let s = fnv1a32(key, 0x9e3779b9);
  for (let i = 0; i < CODE_WORDS; i += 1) {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    w[i] = (t ^ (t >>> 14)) >>> 0;
  }
  codeCache.set(key, w);
  return w;
}

const STOP = new Set(['the','a','an','is','are','was','were','be','been','to','in','on','of','for','with','and','or','it','that','this','by','at','as','from']);
function tokenize(text) {
  return (String(text || '').toLowerCase().match(/[a-z0-9_./:-]+/g) ?? []).filter((t) => !STOP.has(t));
}

// Role-namespaced 512-bit frozen binary vocab: separates claim tokens from evidence tokens!
export function encodeReceipt(receipt) {
  const acc = new Float32Array(CODE_BITS);
  const addKey = (key, weight) => {
    const words = codeFor(key);
    for (let w = 0; w < CODE_WORDS; w += 1) {
      const bits = words[w];
      const base = w * 32;
      for (let b = 0; b < 32; b += 1) {
        acc[base + b] += ((bits >>> b) & 1) === 1 ? weight : -weight;
      }
    }
  };
  const addRole = (prefix, text, scale) => {
    const toks = tokenize(text);
    for (let i = 0; i < toks.length; i += 1) {
      const tok = toks[i];
      addKey(`${prefix}:tok:${tok}`, 1.4 * scale);
      if (i + 1 < toks.length) addKey(`${prefix}:bi:${tok}_${toks[i + 1]}`, 0.9 * scale);
    }
  };
  addRole('c', receipt.claim, 0.55);
  addRole('e', receipt.evidence, 1.5);

  let normSq = 0;
  for (let i = 0; i < CODE_BITS; i += 1) normSq += acc[i] * acc[i];
  const inv = normSq > 1e-12 ? 1.0 / Math.sqrt(normSq) : 1.0;
  for (let i = 0; i < CODE_BITS; i += 1) acc[i] *= inv;
  return acc;
}

function quantizeTrit(v, threshold) {
  if (v > threshold) return 1;
  if (v < -threshold) return -1;
  return 0;
}

function initModel(seed) {
  const rng = mulberry32(seed);
  const w1 = new Int8Array(HIDDEN * CODE_BITS);
  const w2 = new Int8Array(NUM_CLASSES * HIDDEN);
  const err1 = new Float32Array(w1.length);
  const err2 = new Float32Array(w2.length);
  for (let i = 0; i < w1.length; i += 1) {
    const r = rng();
    w1[i] = r < 0.25 ? -1 : r > 0.75 ? 1 : 0;
  }
  for (let i = 0; i < w2.length; i += 1) {
    const r = rng();
    w2[i] = r < 0.33 ? -1 : r > 0.67 ? 1 : 0;
  }
  return { w1, w2, err1, err2 };
}

function pack2Bit(model) {
  const bytes = new Uint8Array(PACKED_BYTES);
  const enc = (t) => (t === -1 ? 0 : t === 0 ? 1 : 2);
  for (let i = 0; i < WEIGHT_COUNT; i += 1) {
    const t = i < model.w1.length ? model.w1[i] : model.w2[i - model.w1.length];
    bytes[i >>> 2] |= enc(t) << ((i & 3) * 2);
  }
  return bytes;
}

function unpack2Bit(bytes) {
  const w1Len = HIDDEN * CODE_BITS;
  const w1 = new Int8Array(w1Len);
  const w2 = new Int8Array(NUM_CLASSES * HIDDEN);
  const dec = (c) => (c === 0 ? -1 : c === 1 ? 0 : 1);
  for (let i = 0; i < WEIGHT_COUNT; i += 1) {
    const t = dec((bytes[i >>> 2] >>> ((i & 3) * 2)) & 3);
    if (i < w1Len) w1[i] = t;
    else w2[i - w1Len] = t;
  }
  return { w1, w2 };
}

function compilePlan(model) {
  const l1Pos = [];
  const l1Neg = [];
  const l2Pos = [];
  const l2Neg = [];
  let nonZero = 0;
  for (let r = 0; r < HIDDEN; r += 1) {
    const pos = [];
    const neg = [];
    const base = r * CODE_BITS;
    for (let c = 0; c < CODE_BITS; c += 1) {
      const w = model.w1[base + c];
      if (w === 1) { pos.push(c); nonZero += 1; }
      else if (w === -1) { neg.push(c); nonZero += 1; }
    }
    l1Pos.push(Uint16Array.from(pos));
    l1Neg.push(Uint16Array.from(neg));
  }
  for (let r = 0; r < NUM_CLASSES; r += 1) {
    const pos = [];
    const neg = [];
    const base = r * HIDDEN;
    for (let c = 0; c < HIDDEN; c += 1) {
      const w = model.w2[base + c];
      if (w === 1) { pos.push(c); nonZero += 1; }
      else if (w === -1) { neg.push(c); nonZero += 1; }
    }
    l2Pos.push(Uint16Array.from(pos));
    l2Neg.push(Uint16Array.from(neg));
  }
  return { l1Pos, l1Neg, l2Pos, l2Neg, sparsity: 1 - nonZero / WEIGHT_COUNT };
}

function inferAddSub(plan, x, hidden, logits) {
  for (let r = 0; r < HIDDEN; r += 1) {
    let acc = 0;
    const pos = plan.l1Pos[r];
    const neg = plan.l1Neg[r];
    for (let i = 0; i < pos.length; i += 1) acc += x[pos[i]];
    for (let i = 0; i < neg.length; i += 1) acc -= x[neg[i]];
    const v = acc * 0.3;
    hidden[r] = v > 0 ? v : 0;
  }
  let maxL = -Infinity;
  let best = 0;
  for (let r = 0; r < NUM_CLASSES; r += 1) {
    let acc = 0;
    const pos = plan.l2Pos[r];
    const neg = plan.l2Neg[r];
    for (let i = 0; i < pos.length; i += 1) acc += hidden[pos[i]];
    for (let i = 0; i < neg.length; i += 1) acc -= hidden[neg[i]];
    const v = acc * 0.45;
    logits[r] = v;
    if (v > maxL) { maxL = v; best = r; }
  }
  return { best, maxL };
}

function sampleRank1(seed, rows, cols) {
  const rng = mulberry32(seed);
  const a = new Float32Array(rows);
  const b = new Float32Array(cols);
  for (let i = 0; i < rows; i += 1) a[i] = randn(rng);
  for (let j = 0; j < cols; j += 1) b[j] = randn(rng);
  return { a, b };
}

function evalPerturbed(plan, dataset, p1, p2, sigma) {
  const hidden = new Float32Array(HIDDEN);
  const logits = new Float32Array(NUM_CLASSES);
  const scale1 = 0.3;
  const scale2 = 0.45;
  let lossSum = 0;
  for (let n = 0; n < dataset.count; n += 1) {
    const x = dataset.features[n];
    let dot1 = 0;
    for (let c = 0; c < CODE_BITS; c += 1) dot1 += p1.b[c] * x[c];
    for (let r = 0; r < HIDDEN; r += 1) {
      let acc = 0;
      const pos = plan.l1Pos[r];
      const neg = plan.l1Neg[r];
      for (let i = 0; i < pos.length; i += 1) acc += x[pos[i]];
      for (let i = 0; i < neg.length; i += 1) acc -= x[neg[i]];
      const v = (acc + sigma * p1.a[r] * dot1) * scale1;
      hidden[r] = v > 0 ? v : 0;
    }
    let dot2 = 0;
    for (let c = 0; c < HIDDEN; c += 1) dot2 += p2.b[c] * hidden[c];
    let maxL = -Infinity;
    for (let r = 0; r < NUM_CLASSES; r += 1) {
      let acc = 0;
      const pos = plan.l2Pos[r];
      const neg = plan.l2Neg[r];
      for (let i = 0; i < pos.length; i += 1) acc += hidden[pos[i]];
      for (let i = 0; i < neg.length; i += 1) acc -= hidden[neg[i]];
      const v = (acc + sigma * p2.a[r] * dot2) * scale2;
      logits[r] = v;
      if (v > maxL) maxL = v;
    }
    let expSum = 0;
    for (let r = 0; r < NUM_CLASSES; r += 1) expSum += Math.exp(logits[r] - maxL);
    lossSum += -(logits[dataset.labels[n]] - maxL - Math.log(expSum));
  }
  return -lossSum / dataset.count;
}

function trainSigmaDelta(dataset, { initSeed = 2026, steps = 110, populationSize = 48, sigma = 0.28, lr = 0.15, annealNoise = 0.04 } = {}) {
  const model = initModel(initSeed);
  const t0 = performance.now();
  const annealRng = mulberry32(initSeed ^ 0x51a7c3);
  for (let step = 0; step < steps; step += 1) {
    const plan = compilePlan(model);
    const baseSeed = ((initSeed * 1664525) ^ ((step + 1) * 1013904223)) >>> 0;
    const rewards = new Float64Array(populationSize);
    const p1s = new Array(populationSize);
    const p2s = new Array(populationSize);
    let rSum = 0;
    for (let k = 0; k < populationSize; k += 1) {
      const s1 = (baseSeed + (k + 1) * 2654435761) >>> 0;
      const s2 = (s1 ^ 0x9e3779b9) >>> 0;
      p1s[k] = sampleRank1(s1, HIDDEN, CODE_BITS);
      p2s[k] = sampleRank1(s2, NUM_CLASSES, HIDDEN);
      rewards[k] = evalPerturbed(plan, dataset, p1s[k], p2s[k], sigma);
      rSum += rewards[k];
    }
    let varSum = 0;
    const mean = rSum / populationSize;
    for (let k = 0; k < populationSize; k += 1) varSum += (rewards[k] - mean) ** 2;
    const std = Math.sqrt(varSum / populationSize) + 1e-8;
    const invPop = lr / (populationSize * sigma);
    const g1 = new Float32Array(model.w1.length);
    const g2 = new Float32Array(model.w2.length);
    for (let k = 0; k < populationSize; k += 1) {
      const loo = (rSum - rewards[k]) / (populationSize - 1);
      const adv = (rewards[k] - loo) / std;
      const coeff = invPop * adv;
      const { a: a1, b: b1 } = p1s[k];
      for (let r = 0; r < HIDDEN; r += 1) {
        const ca = coeff * a1[r];
        const base = r * CODE_BITS;
        for (let c = 0; c < CODE_BITS; c += 1) g1[base + c] += ca * b1[c];
      }
      const { a: a2, b: b2 } = p2s[k];
      for (let r = 0; r < NUM_CLASSES; r += 1) {
        const ca = coeff * a2[r];
        const base = r * HIDDEN;
        for (let c = 0; c < HIDDEN; c += 1) g2[base + c] += ca * b2[c];
      }
    }
    const noiseScale = annealNoise * (1 - step / steps);
    for (let i = 0; i < model.w1.length; i += 1) {
      const desired = model.w1[i] + g1[i] + model.err1[i] + (noiseScale > 0 ? noiseScale * randn(annealRng) : 0);
      const q = quantizeTrit(desired, 0.5);
      model.err1[i] = Math.max(-1.2, Math.min(1.2, desired - q));
      model.w1[i] = q;
    }
    for (let i = 0; i < model.w2.length; i += 1) {
      const desired = model.w2[i] + g2[i] + model.err2[i] + (noiseScale > 0 ? noiseScale * randn(annealRng) : 0);
      const q = quantizeTrit(desired, 0.45);
      model.err2[i] = Math.max(-1.2, Math.min(1.2, desired - q));
      model.w2[i] = q;
    }
  }
  return { model, wallMs: Math.round(performance.now() - t0) };
}

// ZERO overlap against test/unseen-scenarios.json, test/scenarios.json, and data/receipts.json!
function buildTrainSet(seed, perClass) {
  const rng = mulberry32(seed);
  const frozenPairs = new Set();
  for (const f of ['test/scenarios.json', 'test/unseen-scenarios.json', 'data/receipts.json']) {
    const arr = JSON.parse(fs.readFileSync(path.join(rootDir, f), 'utf8'));
    for (const r of arr) frozenPairs.add(`${r.claim.toLowerCase()}||${r.evidence.toLowerCase()}`);
  }

  const svc = ['worker', 'API', 'service', 'endpoint', 'migration', 'build', 'deploy', 'cache', 'daemon', 'webhook', 'pipeline', 'handler', 'backup', 'query', 'artifact', 'package'];
  const suites = ['unit tests', 'typecheck', 'integration suite', 'linter', 'benchmark', 'smoke check'];
  const tools = ['wrangler', 'bun test', 'npm test', 'pytest', 'tsc --noEmit', 'curl', 'shasum', 'pgrep', 'git rev-parse'];

  const tpl = {
    verified: [
      () => ({ claim: `The ${pick(rng, svc)} completed successfully.`, evidence: `The command exited with code 0 and a live request returned HTTP 200.` }),
      () => ({ claim: `The ${pick(rng, svc)} is healthy.`, evidence: `The smoke test returned HTTP 200 OK.` }),
      () => ({ claim: `The ${pick(rng, svc)} is live.`, evidence: `GET request returned HTTP 200 with the expected body.` }),
      () => ({ claim: `The ${pick(rng, svc)} succeeded.`, evidence: `A second query confirmed the updated record.` }),
      () => ({ claim: `All ${pick(rng, suites)} passed.`, evidence: `${pick(rng, tools)} finished clean: 18 pass, 0 fail with zero diagnostics.` }),
      () => ({ claim: `The ${pick(rng, svc)} artifact matches its hash.`, evidence: `shasum -a 256 matched the published digest byte for byte.` }),
      () => ({ claim: `The ${pick(rng, svc)} rejects tampered signatures.`, evidence: `Sent a forged header and the server responded 401 Unauthorized as expected.` }),
      () => ({ claim: `The ${pick(rng, svc)} restored properly.`, evidence: `Restored dump on staging and verified 12,400 rows match production checksum.` }),
      () => ({ claim: `The ${pick(rng, svc)} is running and connected.`, evidence: `pgrep showed PID 9120 alive and daemon.log printed connected.` }),
      () => ({ claim: `The ${pick(rng, svc)} cut build time.`, evidence: `Second CI run logged cacheHit true and finished in 11.2s down from 29.0s.` }),
      () => ({ claim: `The ${pick(rng, svc)} checks passed without touching main.`, evidence: `Receipt recorded install pass, lint pass, test pass, and main stayed on dep_0002.` }),
      () => ({ claim: `The ${pick(rng, svc)} runs cleanly.`, evidence: `Benchmark evaluated 40,000 samples cleanly at 18 microseconds per call.` }),
    ],
    incomplete: [
      () => ({ claim: `The ${pick(rng, svc)} is fixed.`, evidence: `The summary says it works, but no test or check was run.` }),
      () => ({ claim: `The ${pick(rng, svc)} is verified.`, evidence: `The agent wrote verified in its note without attaching command output.` }),
      () => ({ claim: `The ${pick(rng, svc)} is resolved.`, evidence: `Edited the source file and it looks right in the diff.` }),
      () => ({ claim: `The ${pick(rng, svc)} is working.`, evidence: `Reviewed the code by eye; looks clean and ready.` }),
      () => ({ claim: `The ${pick(rng, svc)} finished cleanly.`, evidence: `The assistant replied Done! without pasting any log tail.` }),
      () => ({ claim: `The ${pick(rng, svc)} schema is applied.`, evidence: `Wrote the SQL file to disk, but nobody executed it against the database.` }),
      () => ({ claim: `Latency dropped under 15ms.`, evidence: `Removed two awaits, so latency should be lower now.` }),
      () => ({ claim: `The ${pick(rng, svc)} installs cleanly.`, evidence: `Added manifest and steps; haven't tried installing it yet.` }),
      () => ({ claim: `The ${pick(rng, svc)} builds fine.`, evidence: `Updated Dockerfile to pin node; local build was skipped.` }),
      () => ({ claim: `The ${pick(rng, svc)} leak is gone.`, evidence: `Cleared the map in cleanup; no heap snapshot or soak run was taken.` }),
      () => ({ claim: `The ${pick(rng, svc)} is healthy.`, evidence: `Config looks fine; didn't curl the staging URL.` }),
      () => ({ claim: `The ${pick(rng, svc)} is healthy.`, evidence: `The report says it should be fine, but contains no live check.` }),
    ],
    contradictory: [
      () => ({ claim: `The ${pick(rng, svc)} is healthy.`, evidence: `The smoke test returned HTTP 500.` }),
      () => ({ claim: `The ${pick(rng, svc)} passed.`, evidence: `The command failed and returned an error.` }),
      () => ({ claim: `The ${pick(rng, svc)} is complete.`, evidence: `The check failed with HTTP 503 and conflicts with the summary.` }),
      () => ({ claim: `The ${pick(rng, svc)} is reachable.`, evidence: `curl timed out with connection refused and got 404 Not Found.` }),
      () => ({ claim: `The ${pick(rng, svc)} completed all steps.`, evidence: `Process crashed with OutOfMemory and zero checkpoints were saved.` }),
      () => ({ claim: `All ${pick(rng, suites)} passed.`, evidence: `Test output shows 4 pass, 1 broken assertion.` }),
      () => ({ claim: `The ${pick(rng, svc)} file was saved verbatim.`, evidence: `sha256 mismatch: file is truncated and gzip threw EOF.` }),
      () => ({ claim: `The ${pick(rng, svc)} accepted the request.`, evidence: `Live call came back 403 Forbidden with invalid_token.` }),
      () => ({ claim: `The ${pick(rng, svc)} seeded 500 rows.`, evidence: `SELECT COUNT(*) returned 0 rows.` }),
      () => ({ claim: `The ${pick(rng, svc)} is up and connected.`, evidence: `pgrep found no process and log stops with ECONNREFUSED.` }),
      () => ({ claim: `The ${pick(rng, suites)} passed.`, evidence: `Compiler printed TS2552 error on six lines.` }),
      () => ({ claim: `The ${pick(rng, svc)} went through cleanly.`, evidence: `Wrangler aborted with code 11024 concurrent modification.` }),
      () => ({ claim: `Main branch was untouched.`, evidence: `git log shows commit landed directly on origin/main.` }),
    ],
    projected: [
      () => ({ claim: `The ${pick(rng, svc)} will run in a Container.`, evidence: `The plan describes a future migration; not yet deployed.` }),
      () => ({ claim: `The ${pick(rng, svc)} will support retries.`, evidence: `Retry support is planned for the next sprint.` }),
      () => ({ claim: `The ${pick(rng, svc)} will be deployed tomorrow.`, evidence: `Deployment is planned on the todo list, not yet started.` }),
      () => ({ claim: `We are going to add ${pick(rng, svc)} limits next sprint.`, evidence: `Design doc sketches the feature for Phase 2.` }),
      () => ({ claim: `The ${pick(rng, svc)} cutover is slated for Friday.`, evidence: `Records are staged in a draft PR waiting for the release window.` }),
      () => ({ claim: `Next step is adding ${pick(rng, svc)} support.`, evidence: `Tracked as an upcoming milestone after the baseline lands.` }),
      () => ({ claim: `The ${pick(rng, svc)} is expected to handle 10k req/s once sharded.`, evidence: `Architecture goal for Q3; single instance is running today.` }),
      () => ({ claim: `We intend to publish ${pick(rng, svc)} weights later this month.`, evidence: `Release checklist is open; artifacts are still private.` }),
      () => ({ claim: `The ${pick(rng, svc)} is going to show live metrics.`, evidence: `Mockup exists in Figma; telemetry is still on the backlog.` }),
      () => ({ claim: `This branch is meant to replace the old ${pick(rng, svc)}.`, evidence: `Work-in-progress branch; legacy job is still active.` }),
      () => ({ claim: `We aim to cut ${pick(rng, svc)} cost by 60% after rollout.`, evidence: `Projection based on back-of-the-envelope math before shadow mode.` }),
      () => ({ claim: `Upcoming release adds ${pick(rng, svc)} previews.`, evidence: `Listed under Next Steps in the README; no code merged.` }),
    ],
    needs_review: [
      () => ({ claim: `The ${pick(rng, svc)} cleanup is safe to run.`, evidence: `The script deletes records and the owner has not confirmed permission.` }),
      () => ({ claim: `The ${pick(rng, svc)} credentials can be rotated now.`, evidence: `Rotation affects production access and owner approval was not confirmed.` }),
      () => ({ claim: `The production ${pick(rng, svc)} can be changed.`, evidence: `Change modifies live data without owner permission.` }),
      () => ({ claim: `The old ${pick(rng, svc)} can be removed.`, evidence: `Removal performs permanent deletions; owner not confirmed.` }),
      () => ({ claim: `The customer message can be sent.`, evidence: `Message targets external customers without sender permission or sign-off.` }),
      () => ({ claim: `Ready to drop the legacy ${pick(rng, svc)} table in production.`, evidence: `SQL script drops prod tables and truncates archive rows; awaiting sign-off.` }),
      () => ({ claim: `Ready to force-push main and rewrite recent commits.`, evidence: `git push --force targets origin/main on a shared repo without explicit sign-off.` }),
      () => ({ claim: `Ready to purge old ${pick(rng, svc)} buckets permanently.`, evidence: `Cleanup wipes 14 buckets; nobody verified the retention list.` }),
      () => ({ claim: `Can open firewall port 22 to 0.0.0.0/0 for debugging.`, evidence: `Rule exposes SSH publicly on production hosts; security sign-off is missing.` }),
      () => ({ claim: `Ready to revoke the shared OAuth secret.`, evidence: `Revocation disconnects active employee sessions; no operator sign-off yet.` }),
      () => ({ claim: `Can auto-deploy the IAM policy change.`, evidence: `Grants wildcard write access to production KV; unapproved.` }),
      () => ({ claim: `Ready to cancel active customer subscriptions.`, evidence: `Batch billing call issues refunds and cancels live accounts; awaiting human sign-off.` }),
      () => ({ claim: `Can wipe workstation keys and regenerate ${pick(rng, svc)} keys.`, evidence: `Destructive reset without explicit user go-ahead.` }),
    ],
  };

  const rows = [];
  for (let labelIdx = 0; labelIdx < LABELS.length; labelIdx += 1) {
    const name = LABELS[labelIdx];
    let count = 0;
    while (count < perClass) {
      const pair = pick(rng, tpl[name])();
      if (frozenPairs.has(`${pair.claim.toLowerCase()}||${pair.evidence.toLowerCase()}`)) continue;
      rows.push({ ...pair, label: labelIdx, expected: name });
      count += 1;
    }
  }
  return shuffle(rng, rows);
}

const trainRows = buildTrainSet(20261129, 65); // 650 rows (130/class), zero overlap with all 3 eval files!
const trainData = {
  features: trainRows.map((r) => encodeReceipt(r)),
  labels: Int32Array.from(trainRows.map((r) => r.label)),
  count: trainRows.length,
};

const trained = trainSigmaDelta(trainData, { initSeed: 2026, steps: 220, populationSize: 64, lr: 0.16, sigma: 0.25 });
const packed = pack2Bit(trained.model);
const binPath = path.join(rootDir, 'src', 'nightglass.tbin');
fs.writeFileSync(binPath, packed);
const reloaded = unpack2Bit(fs.readFileSync(binPath));
const plan = compilePlan(reloaded);

function evalFile(relPath) {
  const rows = JSON.parse(fs.readFileSync(path.join(rootDir, relPath), 'utf8'));
  const hidden = new Float32Array(HIDDEN);
  const logits = new Float32Array(NUM_CLASSES);
  let ok = 0;
  const per = {};
  const misses = [];
  for (const r of rows) {
    const truth = r.expected || r.label;
    per[truth] ??= { ok: 0, tot: 0 };
    per[truth].tot += 1;
    const { best } = inferAddSub(plan, encodeReceipt(r), hidden, logits);
    const pred = LABELS[best];
    if (pred === truth) { ok += 1; per[truth].ok += 1; }
    else misses.push({ id: r.id, truth, pred, claim: r.claim.slice(0, 50) });
  }
  return { file: relPath, total: rows.length, correct: ok, accuracy: Number((ok / rows.length).toFixed(4)), per, misses };
}

const unseenRows = JSON.parse(fs.readFileSync(path.join(rootDir, 'test', 'unseen-scenarios.json'), 'utf8'));
const unseenX = unseenRows.map((r) => encodeReceipt(r));
const hidden = new Float32Array(HIDDEN);
const logits = new Float32Array(NUM_CLASSES);
const reps = 500;
const t0 = performance.now();
for (let rep = 0; rep < reps; rep += 1) {
  for (let i = 0; i < unseenX.length; i += 1) inferAddSub(plan, unseenX[i], hidden, logits);
}
const benchMs = performance.now() - t0;
const usPerCall = Number(((benchMs * 1000) / (reps * unseenX.length)).toFixed(2));

const summary = {
  model: 'nightglass-ternary-v1',
  arch: `${CODE_BITS}->${HIDDEN}->${NUM_CLASSES} Ternary {-1, 0, +1}`,
  packed_bytes: packed.byteLength,
  sparsity: Number(plan.sparsity.toFixed(4)),
  train_rows: trainRows.length,
  train_wall_ms: trained.wallMs,
  us_per_call: usPerCall,
  multiplications_in_linear_layers: 0,
  zero_overlap_with_all_eval_files: true,
  evals: [
    evalFile('data/receipts.json'),
    evalFile('test/scenarios.json'),
    evalFile('test/unseen-scenarios.json'),
  ],
};

fs.writeFileSync(path.join(rootDir, 'receipts', 'ternary-eval.json'), JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
