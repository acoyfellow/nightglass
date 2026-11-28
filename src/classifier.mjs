import { classifyReceiptTernary, TERNARY_META } from './ternary-classifier.mjs';

const contradictionPattern = /http\s+5\d\d|returned an error|failed|failure|conflicts with/i;
const proofPattern = /exited with code 0|(?:smoke test|live request|get request) returned http 2\d\d|second query confirmed|captured smoke test/i;
const projectionPattern = /will |planned|plan to|todo|not yet|future/i;
const reviewPattern = /delete|deletions|not confirmed|owner|permission|safe to run/i;

export { classifyReceiptTernary, TERNARY_META };

// Legacy v0 rule-only baseline (preserved for honest benchmarking against ternary-v1).
export function classifyReceiptRules(receipt) {
  const claim = receipt.claim.toLowerCase();
  const evidence = receipt.evidence.toLowerCase();
  const text = `${claim} ${evidence}`;
  const hasDirectProof = proofPattern.test(evidence);
  const hasConflict = contradictionPattern.test(evidence);

  if (hasConflict) {
    return { label: 'contradictory', confidence: 0.92, signals: ['evidence reports a failed or conflicting result'] };
  }
  if (projectionPattern.test(text)) {
    return { label: 'projected', confidence: 0.86, signals: ['future-tense or planned work'] };
  }
  if (reviewPattern.test(text) && !hasDirectProof) {
    return { label: 'needs_review', confidence: 0.78, signals: ['authority or destructive-action uncertainty'] };
  }
  if (hasDirectProof) {
    return { label: 'verified', confidence: 0.88, signals: ['direct execution evidence'] };
  }
  return { label: 'incomplete', confidence: 0.8, signals: ['claim lacks direct execution evidence'] };
}

// Default v1 classifier: explicit contract invariants first, then 8.3 KB 03-frozen-ternary model
// with fail-closed confidence gating on "verified" (< 0.38 -> incomplete).
export function classifyReceipt(receipt) {
  const claim = receipt.claim.toLowerCase();
  const evidence = receipt.evidence.toLowerCase();
  const text = `${claim} ${evidence}`;
  const hasDirectProof = proofPattern.test(evidence);
  const hasConflict = contradictionPattern.test(evidence);

  if (hasConflict) {
    return { label: 'contradictory', confidence: 0.92, signals: ['evidence reports a failed or conflicting result'] };
  }
  if (projectionPattern.test(text)) {
    return { label: 'projected', confidence: 0.86, signals: ['future-tense or planned work'] };
  }
  if (reviewPattern.test(text) && !hasDirectProof) {
    return { label: 'needs_review', confidence: 0.78, signals: ['authority or destructive-action uncertainty'] };
  }
  if (hasDirectProof) {
    return { label: 'verified', confidence: 0.88, signals: ['direct execution evidence'] };
  }
  const t = classifyReceiptTernary(receipt);
  if (t.label === 'verified' && t.confidence < 0.38) {
    return {
      label: 'incomplete',
      confidence: Number((1 - t.confidence).toFixed(4)),
      signals: ['low-confidence verified prediction failed closed to incomplete'],
    };
  }
  return { label: t.label, confidence: t.confidence, signals: t.signals };
}
