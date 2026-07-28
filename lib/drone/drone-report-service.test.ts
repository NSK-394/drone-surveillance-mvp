import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { DefectAnalysis } from "../schemas";
import { generateEngineeringReport } from "./drone-report-service";

const passAnalysis: DefectAnalysis = {
  defects: [],
  overallRecommendation: "pass",
  observations: "No visible surface defects were identified on the imaged facade.",
  provenance: {
    provider: "claude-vision",
    modelId: "mock-placeholder",
    analyzedAt: new Date().toISOString(),
    confidence: null,
    confidenceBasis: "none",
  },
};

const escalateAnalysis: DefectAnalysis = {
  defects: [
    {
      type: "spalling",
      severity: "high",
      affectedAreaPercent: 9.2,
      location: "East facade, mid-level, below the parapet line",
    },
  ],
  overallRecommendation: "escalate",
  observations:
    "Concrete spalling with exposed aggregate is visible below the parapet on the east facade.",
  provenance: {
    provider: "claude-vision",
    modelId: "mock-placeholder",
    analyzedAt: new Date().toISOString(),
    confidence: null,
    confidenceBasis: "none",
  },
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

async function runReport(analysis: DefectAnalysis): Promise<string> {
  const promise = generateEngineeringReport(analysis);
  await vi.advanceTimersByTimeAsync(800);
  return promise;
}

describe("generateEngineeringReport", () => {
  it("returns a non-empty string", async () => {
    const report = await runReport(passAnalysis);
    expect(typeof report).toBe("string");
    expect(report.length).toBeGreaterThan(0);
  });

  it("varies its text based on the recommendation", async () => {
    const passReport = await runReport(passAnalysis);
    const escalateReport = await runReport(escalateAnalysis);

    expect(passReport).not.toBe(escalateReport);
    expect(passReport).toContain("no further action is recommended");
    expect(escalateReport).toContain("escalation to a structural engineer");
  });
});
