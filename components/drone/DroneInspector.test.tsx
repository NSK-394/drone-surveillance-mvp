import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DroneInspector from "./DroneInspector";
import { analyzeDroneImage } from "@/app/actions";
import type { AnalyzeDroneImageResult } from "@/app/actions";
import type { DroneAnalysisResult } from "@/lib/drone/schemas";

vi.mock("@/app/actions", () => ({
  analyzeDroneImage: vi.fn(),
}));

const successResult: DroneAnalysisResult = {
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
  engineeringReport: "Monitoring is recommended for the observed crack.",
};

function getFileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="file"]');
  if (!input) throw new Error("file input not found");
  return input as HTMLInputElement;
}

async function selectFile(container: HTMLElement) {
  const file = new File(["fake-bytes"], "drone.jpg", { type: "image/jpeg" });
  await userEvent.upload(getFileInput(container), file);
}

describe("DroneInspector", () => {
  it("disables the submit button until a file is selected", async () => {
    const { container } = render(<DroneInspector />);
    const submitButton = screen.getByRole("button", { name: /inspect structure/i });
    expect(submitButton).toBeDisabled();

    await selectFile(container);

    expect(submitButton).toBeEnabled();
  });

  it("shows the loading state while the analysis is pending", async () => {
    let resolveAnalyze!: (value: AnalyzeDroneImageResult) => void;
    const pending = new Promise<AnalyzeDroneImageResult>((resolve) => {
      resolveAnalyze = resolve;
    });
    vi.mocked(analyzeDroneImage).mockReturnValue(pending);

    const { container } = render(<DroneInspector />);
    await selectFile(container);
    await userEvent.click(screen.getByRole("button", { name: /inspect structure/i }));

    expect(await screen.findByText(/Analyzing Drone Image/i)).toBeInTheDocument();

    resolveAnalyze({ success: true, data: successResult });
  });

  it("shows the results on a successful response", async () => {
    vi.mocked(analyzeDroneImage).mockResolvedValue({
      success: true,
      data: successResult,
    });

    const { container } = render(<DroneInspector />);
    await selectFile(container);
    await userEvent.click(screen.getByRole("button", { name: /inspect structure/i }));

    expect(await screen.findByText("AI Analysis Complete")).toBeInTheDocument();
    expect(await screen.findByText(successResult.engineeringReport)).toBeInTheDocument();
  });

  it("shows the error banner instead of results on an error response", async () => {
    vi.mocked(analyzeDroneImage).mockResolvedValue({
      success: false,
      error: "Analysis failed unexpectedly. Please try again.",
    });

    const { container } = render(<DroneInspector />);
    await selectFile(container);
    await userEvent.click(screen.getByRole("button", { name: /inspect structure/i }));

    expect(
      await screen.findByText("Analysis failed unexpectedly. Please try again.")
    ).toBeInTheDocument();
    expect(screen.queryByText("AI Analysis Complete")).not.toBeInTheDocument();
  });
});
