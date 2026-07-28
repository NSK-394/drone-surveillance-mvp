import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DroneSeverityBadge from "./DroneSeverityBadge";
import type { Severity } from "@/lib/schemas";

const CASES: Array<{ severity: Severity; label: string; colorClass: string }> = [
  { severity: "low", label: "Low", colorClass: "bg-green-100" },
  { severity: "medium", label: "Medium", colorClass: "bg-yellow-100" },
  { severity: "high", label: "High", colorClass: "bg-orange-100" },
];

describe("DroneSeverityBadge", () => {
  it.each(CASES)(
    "renders label $label with color class $colorClass for severity $severity",
    ({ severity, label, colorClass }) => {
      render(<DroneSeverityBadge severity={severity} />);
      const badge = screen.getByText(label);
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveClass(colorClass);
    }
  );
});
