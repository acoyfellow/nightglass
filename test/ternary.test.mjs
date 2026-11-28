import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { classifyReceipt, classifyReceiptRules, classifyReceiptTernary, TERNARY_META } from '../src/classifier.mjs';

test('locked eval files match SHA-256 hashes in test/eval.lock', async () => {
  const lockText = await readFile(new URL('./eval.lock', import.meta.url), 'utf8');
  const lines = lockText.trim().split('\n');
  assert.equal(lines.length, 2);
  for (const line of lines) {
    const [expectedHash, relPath] = line.trim().split(/\s+/);
    const bytes = await readFile(new URL(`../${relPath}`, import.meta.url));
    const actualHash = crypto.createHash('sha256').update(bytes).digest('hex');
    assert.equal(actualHash, expectedHash, `SHA-256 mismatch for ${relPath}`);
  }
});

test('8.3 KB ternary model beats legacy regex baseline on frozen unseen receipts', async () => {
  const unseen = JSON.parse(await readFile(new URL('./unseen-scenarios.json', import.meta.url), 'utf8'));
  const tbin = await readFile(new URL('../src/nightglass.tbin', import.meta.url));
  assert.equal(tbin.byteLength, 8272);
  assert.equal(TERNARY_META.packedBytes, 8272);
  assert.equal(TERNARY_META.linearMultiplications, 0);

  let rulesOk = 0;
  let ternaryOk = 0;
  let hybridOk = 0;
  for (const row of unseen) {
    if (classifyReceiptRules(row).label === row.expected) rulesOk += 1;
    if (classifyReceiptTernary(row).label === row.expected) ternaryOk += 1;
    if (classifyReceipt(row).label === row.expected) hybridOk += 1;
  }

  assert.equal(rulesOk, 10, 'legacy 4-regex baseline only hits the fallback incomplete class on unseen wording');
  assert.ok(ternaryOk / unseen.length >= 0.9, `expected pure ternary >= 0.90, got ${ternaryOk}/${unseen.length}`);
  assert.ok(hybridOk / unseen.length >= 0.9, `expected hybrid >= 0.90, got ${hybridOk}/${unseen.length}`);
});
