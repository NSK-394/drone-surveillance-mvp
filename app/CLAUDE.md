# Drone Surveillance — placeholder API contract

This module is fully wired end-to-end, but the actual AI analysis is
**mocked**. This file is the map for whoever wires up the real calls.

## The two swap-in points

1. **`lib/drone/drone-inspection-service.ts` → `detectDroneDefects(image)`**
   Currently returns a random pick from a small set of realistic mock
   `DefectAnalysis` objects after a ~1.2s delay. Replace the function body
   with a real call: base64-encode `image.bytes`, send it as a Claude vision
   message via `@anthropic-ai/sdk` (not yet a dependency here — add it when
   wiring this in), instruct the model to return JSON matching a raw-output
   schema (no confidence field — see below), parse + validate that response,
   then attach `provenance` yourself with `confidence: null` /
   `confidenceBasis: "none"` — never let the model report its own confidence.
   Or wire a trained detection model instead, in which case it CAN report a
   real `confidence` with `confidenceBasis: "model_score"` (raw) or
   `"calibrated"` (only once validated against your own image distribution).
   **Nothing outside this function needs to change.**

2. **`lib/drone/drone-report-service.ts` → `generateEngineeringReport(analysis)`**
   Currently builds a templated paragraph from the `DefectAnalysis` fields
   after a ~0.8s delay. Replace the body with a real Claude call — pass the
   already-validated `DefectAnalysis` as structured context (no need to
   re-send the image) and prompt for a 3–5 sentence engineering report.
   **Nothing outside this function needs to change.**

Both functions are called once each, in sequence, from `app/actions.ts`'s
`analyzeDroneImage` Server Action. That file owns validation/orchestration
only and should not need to change when either swap-in lands.

## Response contract

`app/actions.ts` returns:

```ts
type AnalyzeDroneImageResult =
  | { success: true; data: DroneAnalysisResult }
  | { success: false; error: string };
```

`DroneAnalysisResult` (`lib/drone/schemas.ts`) is the shared
`DefectAnalysisSchema` from `lib/schemas.ts` (`defects[]`,
`overallRecommendation`, `observations`, `provenance`) extended with one
field:

```ts
engineeringReport: string; // the 3–5 sentence paragraph from step 2 above
```

`lib/schemas.ts` is a general-purpose defect-detection contract, not
drone-specific — its `DefectType` enum (crack, spalling, corrosion, etc.)
already covers facade/structure defects seen from drone imagery, and its
`provenance` block is what enforces the "no fabricated confidence from an
LLM" rule described above. Extend that file (not a parallel one) if a
genuinely new defect type is needed.

## Rate limiting

`lib/drone/rate-limit.ts` is a global, in-memory, sliding-window counter (5
requests / 60s across all visitors). It is explicitly **not**
production-grade: resets on restart, not scoped per user/IP, and doesn't work
across multiple server instances. Swap for a shared store (e.g. Redis) before
any real deployment.

## Environment

No environment variables are needed for the mock. Once the real Claude call
lands in `detectDroneDefects`/`generateEngineeringReport`, add
`ANTHROPIC_API_KEY` (required) and optionally `ANTHROPIC_MODEL` — validate
them the same way other NDT modules in this product suite do, with a small
Zod-checked `lib/env.ts` that fails fast at import time rather than mid-request.
