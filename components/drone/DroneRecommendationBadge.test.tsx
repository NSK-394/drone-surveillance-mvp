import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DroneRecommendationBadge from "./DroneRecommendationBadge";
import type { RecommendedAction } from "@/lib/schemas";

const CASES: Array<{ recommendation: RecommendedAction; label: string; colorClass: string }> = [
  { recommendation: "pass", label: "PASS", colorClass: "bg-green-100" },
  { recommendation: "monitor", label: "MONITOR", colorClass: "bg-yellow-100" },
  { recommendation: "escalate", label: "ESCALATE", colorClass: "bg-red-100" },
];

describe("DroneRecommendationBadge", () => {
  it.each(CASES)(
    "renders label $label with color class $colorClass for recommendation $recommendation",
    ({ recommendation, label, colorClass }) => {
      render(<DroneRecommendationBadge recommendation={recommendation} />);
      const badge = screen.getByText(label);
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveClass(colorClass);
    }
  );
});
