import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DefectAnalysisSchema } from "../schemas";
import type { DetectionImage } from "../schemas";
import { detectDroneDefects } from "./drone-inspection-service";

const fakeImage: DetectionImage = {
  bytes: new Uint8Array([1, 2, 3]),
  mediaType: "image/jpeg",
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("detectDroneDefects", () => {
  it("always returns a schema-valid DefectAnalysis", async () => {
    // Scenario selection is random, so run several iterations to exercise
    // multiple mock scenarios (defects present, empty, single vs. multiple).
    for (let i = 0; i < 10; i++) {
      const promise = detectDroneDefects(fakeImage);
      await vi.advanceTimersByTimeAsync(1200);
      const result = await promise;

      expect(DefectAnalysisSchema.safeParse(result).success).toBe(true);
    }
  });

  it("never fabricates a confidence score — provenance is always null/none", async () => {
    for (let i = 0; i < 10; i++) {
      const promise = detectDroneDefects(fakeImage);
      await vi.advanceTimersByTimeAsync(1200);
      const result = await promise;

      expect(result.provenance.confidence).toBeNull();
      expect(result.provenance.confidenceBasis).toBe("none");
    }
  });
});
