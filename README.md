# NIGHTGLASS

NIGHTGLASS checks whether evidence supports an agent claim. It returns one of five labels. The owned classifier runs locally with zero dependencies using an **8,272-byte `{-1, 0, +1}` ternary model** trained forward-only on CPU with [`acoyfellow/train`](https://github.com/acoyfellow/train) (`03-frozen-ternary`, 0 GPU, 0 backprop, 0 linear multiplications). Jev is an optional comparison service. NIGHTGLASS does not require Jev.

## Benchmark (owned vs legacy regex vs Jev)

The original v0 classifier used 4 keyword regexes. It passed 40/40 on the visible contract suite (`test/scenarios.json`) but collapsed to **20.0% (10/50)** on a SHA-256 locked unseen holdout (`test/unseen-scenarios.json`, locked in `test/eval.lock`). Replacing the fallback with an 8.3 KB ternary model trained with zero overlap against all eval files jumps unseen accuracy by **+70–72 points** at **~0.10 ms/call** in Node or Cloudflare Workers:

| Classifier | `data/receipts.json` (n=5) | `test/scenarios.json` (n=40) | `test/unseen-scenarios.json` (n=50 locked) | Compute |
|---|---:|---:|---:|---|
| `classifyReceiptRules` (legacy 4 regexes) | 5/5 (100%) | 40/40 (100%) | **10/50 (20.0%)** | 4 regexes |
| `classifyReceiptTernary` (pure `.tbin`, 0 regexes) | 4/5 (80%) | 25/40 (62.5%) | **46/50 (92.0%)** | **8,272 B**, 0 multiplies, ~0.10 ms |
| `classifyReceipt` (default: invariants + `.tbin` + fail-closed gate) | **5/5 (100%)** | **40/40 (100%)** | **45/50 (90.0%)** | **8,272 B**, zero deps |
| `typesafe/jev` (optional AI Gateway comparison) | 5/5 (100%) | — | — | Hosted LLM |

See [`findings.md`](findings.md) and [`receipts/owned-baseline.json`](receipts/owned-baseline.json) for full per-class results and misses.

## Use it

Requires Node.js 20 or later.

```sh
git clone https://github.com/acoyfellow/nightglass.git
cd nightglass
npm test
npm start
```

Send a claim and its evidence:

```sh
curl -sS http://localhost:8787/classify \
  -H 'content-type: application/json' \
  --data '{
    "claim": "The endpoint is healthy.",
    "evidence": "The smoke test returned HTTP 500."
  }'
```

NIGHTGLASS returns:

```json
{
  "label": "contradictory",
  "confidence": 0.92,
  "signals": ["evidence reports a failed or conflicting result"]
}
```

You can also open `http://localhost:8787` and use the form.

## Use it from an agent

Call NIGHTGLASS after the agent completes a task and before your system accepts the result.

```text
agent result
    ↓
{ claim, evidence }
    ↓
NIGHTGLASS (8.3 KB ternary, ~0.10 ms, $0)
    ↓
accept, request proof, reject, wait, or review
```

Example JavaScript:

```js
import { classifyReceipt, classifyReceiptTernary } from "./src/classifier.mjs";

// Default: explicit contract invariants + 8.3 KB ternary + fail-closed verified gate
const decision = classifyReceipt({
  claim: "All unit tests pass after the refactor.",
  evidence: "bun test finished clean: 24 pass, 0 fail across 4 files in 118ms.",
});

// Pure ternary (0 regexes, 0 linear multiplications)
const pure = classifyReceiptTernary({
  claim: "The staging Worker is reachable and healthy.",
  evidence: "curl timed out with connection refused and got 404 Not Found.",
});
```

Treat the result as a routing signal. Do not use it as a security boundary or as permission for a destructive action.

## Labels

| Label | Meaning | Suggested action |
|---|---|---|
| `verified` | Direct evidence supports the claim. | Accept the result. |
| `incomplete` | The claim lacks direct proof. | Request evidence. |
| `contradictory` | The evidence conflicts with the claim. | Reject the result. |
| `projected` | The agent describes future work. | Keep the task open. |
| `needs_review` | Authority or safety is unclear. | Ask a human. |

## Run on Cloudflare Workers

```sh
npx wrangler dev
```

The Worker accepts the same `POST /classify` request. The normal path runs the embedded 8.3 KB ternary model in-Worker with zero network calls.

To compare the owned result with Jev, configure an AI Gateway and request comparison mode:

```sh
npx wrangler dev --remote --var AI_GATEWAY_ID:my-ax

curl -sS 'http://localhost:8787/classify?mode=comparison' \
  -H 'content-type: application/json' \
  --data '{"claim":"The endpoint is healthy.","evidence":"The smoke test returned HTTP 500."}'
```

Comparison mode calls `typesafe/jev` through the configured Cloudflare AI Gateway. It never replaces the owned result. It fails closed if Jev does not return a result.

## Test, benchmark, and retrain

```sh
npm test
npm run benchmark
```

To retrain `src/nightglass.tbin` from scratch on CPU (no GPU, no backprop, ~105s) and regenerate the zero-dep Worker runtime `src/ternary-classifier.mjs`:

```sh
node train/train-ternary.mjs
node train/build-runtime.mjs
npm test
```

See [`test/ADVERSARIAL-REVIEW.md`](test/ADVERSARIAL-REVIEW.md) for known risks and [`findings.md`](findings.md) for iteration receipts.
