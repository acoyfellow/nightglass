# NIGHTGLASS findings

## Iteration 1 — Keyword / regex baseline (disproven on unseen wording)

- The original 4-regex baseline (`classifyReceiptRules`) hit **40/40 (100%)** on the visible contract suite (`test/scenarios.json`) and **5/5 (100%)** on `data/receipts.json` (matching Jev's 5/5).
- When evaluated on a **SHA-256 locked unseen holdout** of 50 realistic agent receipts (`test/unseen-scenarios.json`, locked in `test/eval.lock`), the 4 regexes collapsed to **10/50 (20.0%)** — 0/10 on `verified`, 0/10 on `contradictory`, 0/10 on `projected`, 0/10 on `needs_review`, and 10/10 only because it defaulted everything to `incomplete`.
- This confirmed the Iteration 1 hypothesis: isolated keyword regexes overfit the contract phrases and fail on normal agent wording.

## Iteration 2 — 8.3 KB `03-frozen-ternary` model (`train` + NIGHTGLASS)

- Trained a **512 → 64 → 5 strict `{-1, 0, +1}` ternary MLP** (`src/nightglass.tbin`, **8,272 bytes**, **0 linear multiplications**) forward-only on CPU using [`acoyfellow/train`](https://github.com/acoyfellow/train) (`03-frozen-ternary` Sigma-Delta LOO-ROLL, zero GPU, zero backprop) with role-namespaced `claim:` and `evidence:` tokens and **zero overlap** with any eval file.
- Results across all three eval sets (`npm run benchmark`):

| Classifier | `data/receipts.json` (n=5) | `test/scenarios.json` (n=40 contract) | `test/unseen-scenarios.json` (n=50 locked unseen) | Size / Compute |
|---|---:|---:|---:|---|
| `rules-v0` (4 regexes) | 5/5 (100%) | 40/40 (100%) | **10/50 (20.0%)** | 4 regexes |
| `ternary-v1` (pure `.tbin`, 0 regexes) | 4/5 (80%) | 25/40 (62.5%) | **46/50 (92.0%)** | **8,272 B**, 0 multiplies, ~0.10 ms |
| `hybrid-v1` (default: invariants + `.tbin` + fail-closed gate) | **5/5 (100%)** | **40/40 (100%)** | **45/50 (90.0%)** | **8,272 B**, zero deps, Worker-ready |
| `typesafe/jev` (offline AI Gateway oracle) | 5/5 (100%) | — | — | Hosted LLM via AI Gateway |

- The 0.80 threshold is met on both the contract suite (**100%**) and the frozen unseen holdout (**92.0%** pure ternary / **90.0%** hybrid).
- Remaining limit: `test/unseen-scenarios.json` is still 50 hand-authored receipts; production workflows should continue logging disagreements against Jev or human review and retraining `src/nightglass.tbin` via `node train/train-ternary.mjs && node train/build-runtime.mjs`.
