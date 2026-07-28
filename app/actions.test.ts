import { describe, it, expect, beforeEach, vi } from "vitest";
import { checkRateLimit } from "@/lib/drone/rate-limit";
import { detectDroneDefects } from "@/lib/drone/drone-inspection-service";
import { generateEngineeringReport } from "@/lib/drone/drone-report-service";
import { MAX_UPLOAD_BYTES, DroneAnalysisResultSchema } from "@/lib/drone/schemas";
import type { DefectAnalysis } from "@/lib/schemas";
import { analyzeDroneImage } from "./actions";

vi.mock("@/lib/drone/rate-limit", () => ({
  checkRateLimit: vi.fn(),
}));
vi.mock("@/lib/drone/drone-inspection-service", () => ({
  detectDroneDefects: vi.fn(),
}));
vi.mock("@/lib/drone/drone-report-service", () => ({
  generateEngineeringReport: vi.fn(),
}));

const mockAnalysis: DefectAnalysis = {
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
};

function formDataWithFile(file: File | null): FormData {
  const formData = new FormData();
  if (file) formData.set("image", file);
  return formData;
}

beforeEach(() => {
  vi.mocked(checkRateLimit).mockReturnValue(true);
  vi.mocked(detectDroneDefects).mockResolvedValue(mockAnalysis);
  vi.mocked(generateEngineeringReport).mockResolvedValue(
    "A hairline crack is visible near the upper-floor window corner. It is recommended that this area be logged for periodic monitoring."
  );
});

describe("analyzeDroneImage", () => {
  it("rejects when no file is provided", async () => {
    const result = await analyzeDroneImage(formDataWithFile(null));
    expect(result).toEqual({
      success: false,
      error: "Please select an image to upload.",
    });
  });

  it("rejects an unsupported file type", async () => {
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });
    const result = await analyzeDroneImage(formDataWithFile(file));
    expect(result).toEqual({
      success: false,
      error: "Unsupported file type. Please upload a JPEG, PNG, or WEBP image.",
    });
  });

  it("rejects a file over MAX_UPLOAD_BYTES", async () => {
    const oversized = new File(
      [new Uint8Array(MAX_UPLOAD_BYTES + 1)],
      "big.jpg",
      { type: "image/jpeg" }
    );
    const result = await analyzeDroneImage(formDataWithFile(oversized));
    expect(result).toEqual({
      success: false,
      error: "File is too large. Maximum size is 15MB.",
    });
  });

  it("returns success:true with valid data for a valid image", async () => {
    const file = new File(["fake-bytes"], "drone.jpg", { type: "image/jpeg" });
    const result = await analyzeDroneImage(formDataWithFile(file));

    expect(result.success).toBe(true);
    if (result.success) {
      expect(DroneAnalysisResultSchema.safeParse(result.data).success).toBe(true);
      expect(result.data.overallRecommendation).toBe("monitor");
    }
  });

  it("returns success:false when the rate limiter blocks the request", async () => {
    vi.mocked(checkRateLimit).mockReturnValue(false);

    const file = new File(["fake-bytes"], "drone.jpg", { type: "image/jpeg" });
    const result = await analyzeDroneImage(formDataWithFile(file));

    expect(result).toEqual({
      success: false,
      error: "Too many analysis requests right now. Please wait a minute and try again.",
    });
  });
});
