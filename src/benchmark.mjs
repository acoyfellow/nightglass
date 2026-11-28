import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { classifyReceipt, classifyReceiptRules, classifyReceiptTernary, TERNARY_META } from './classifier.mjs';

function scoreSet(name, rows, fn) {
  let correct = 0;
  const perClass = {};
  const misses = [];
  for (const row of rows) {
    const expected = row.expected || row.label;
    perClass[expected] ??= { correct: 0, total: 0 };
    perClass[expected].total += 1;
    const out = fn(row);
    if (out.label === expected) {
      correct += 1;
      perClass[expected].correct += 1;
    } else {
      misses.push({ id: row.id, expected, predicted: out.label });
    }
  }
  return {
    dataset: name,
    total: rows.length,
    correct,
    accuracy: Number((correct / rows.length).toFixed(4)),
    perClass,
    misses,
  };
}

const fixed = JSON.parse(await readFile(new URL('../data/receipts.json', import.meta.url)));
const contract = JSON.parse(await readFile(new URL('../test/scenarios.json', import.meta.url)));
const unseen = JSON.parse(await readFile(new URL('../test/unseen-scenarios.json', import.meta.url)));

const t0 = performance.now();
for (let rep = 0; rep < 200; rep += 1) {
  for (const r of unseen) classifyReceiptTernary(r);
}
const ternaryUsPerCall = Number((((performance.now() - t0) * 1000) / (200 * unseen.length)).toFixed(2));

const report = {
  experiment: 'NIGHTGLASS',
  recorded_at: new Date().toISOString(),
  ternary_meta: { ...TERNARY_META, usPerCall: ternaryUsPerCall },
  summary: {
    'data/receipts.json': {
      rules_v0: scoreSet('data/receipts.json', fixed, classifyReceiptRules).accuracy,
      ternary_v1: scoreSet('data/receipts.json', fixed, classifyReceiptTernary).accuracy,
      hybrid_v1: scoreSet('data/receipts.json', fixed, classifyReceipt).accuracy,
    },
    'test/scenarios.json': {
      rules_v0: scoreSet('test/scenarios.json', contract, classifyReceiptRules).accuracy,
      ternary_v1: scoreSet('test/scenarios.json', contract, classifyReceiptTernary).accuracy,
      hybrid_v1: scoreSet('test/scenarios.json', contract, classifyReceipt).accuracy,
    },
    'test/unseen-scenarios.json': {
      rules_v0: scoreSet('test/unseen-scenarios.json', unseen, classifyReceiptRules).accuracy,
      ternary_v1: scoreSet('test/unseen-scenarios.json', unseen, classifyReceiptTernary).accuracy,
      hybrid_v1: scoreSet('test/unseen-scenarios.json', unseen, classifyReceipt).accuracy,
    },
  },
  unseen_details: {
    rules_v0: scoreSet('test/unseen-scenarios.json', unseen, classifyReceiptRules),
    ternary_v1: scoreSet('test/unseen-scenarios.json', unseen, classifyReceiptTernary),
    hybrid_v1: scoreSet('test/unseen-scenarios.json', unseen, classifyReceipt),
  },
};

await mkdir(new URL('../receipts/', import.meta.url), { recursive: true });
await writeFile(new URL('../receipts/owned-baseline.json', import.meta.url), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report.summary, null, 2));
console.log('ternary_meta:', JSON.stringify(report.ternary_meta));
