import { describe, it, expect } from "vitest";
import { DroneAnalysisResultSchema, MAX_UPLOAD_BYTES } from "./schemas";
import type { DroneAnalysisResult } from "./schemas";

const validResult: DroneAnalysisResult = {
  defects: [
    {
      type: "crack",
      severity: "medium",
      affectedAreaPercent: 4.5,
      location: "North facade, upper floor",
    },
  ],
  overallRecommendation: "monitor",
  observations: "A hairline crack is visible near the upper-floor window corner.",
  provenance: {
    provider: "claude-vision",
    modelId: "mock-placeholder",
    analyzedAt: new Date().toISOString(),
    confidence: null,
    confidenceBasis: "none",
  },
  engineeringReport:
    "A hairline crack is visible near the upper-floor window corner. It is recommended that this area be logged for periodic monitoring.",
};

describe("DroneAnalysisResultSchema", () => {
  it("accepts a well-formed object", () => {
    expect(DroneAnalysisResultSchema.safeParse(validResult).success).toBe(true);
  });

  it("rejects an object missing a required field (observations)", () => {
    const rest: Record<string, unknown> = { ...validResult };
    delete rest.observations;
    expect(DroneAnalysisResultSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects an object missing engineeringReport", () => {
    const rest: Record<string, unknown> = { ...validResult };
    delete rest.engineeringReport;
    expect(DroneAnalysisResultSchema.safeParse(rest).success).toBe(false);
  });

  it("rejects the wrong type for overallRecommendation", () => {
    const invalid = { ...validResult, overallRecommendation: "unknown" };
    expect(DroneAnalysisResultSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects the wrong type for a defect's affectedAreaPercent", () => {
    const invalid = {
      ...validResult,
      defects: [{ ...validResult.defects[0], affectedAreaPercent: "a lot" }],
    };
    expect(DroneAnalysisResultSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects an empty engineeringReport", () => {
    const invalid = { ...validResult, engineeringReport: "" };
    expect(DroneAnalysisResultSchema.safeParse(invalid).success).toBe(false);
  });

  it("rejects an engineeringReport over 2000 characters", () => {
    const invalid = { ...validResult, engineeringReport: "x".repeat(2001) };
    expect(DroneAnalysisResultSchema.safeParse(invalid).success).toBe(false);
  });

  it("accepts an engineeringReport of exactly 2000 characters (boundary)", () => {
    const valid = { ...validResult, engineeringReport: "x".repeat(2000) };
    expect(DroneAnalysisResultSchema.safeParse(valid).success).toBe(true);
  });
});

describe("MAX_UPLOAD_BYTES", () => {
  it("equals 15MB", () => {
    expect(MAX_UPLOAD_BYTES).toBe(15 * 1024 * 1024);
  });
});
