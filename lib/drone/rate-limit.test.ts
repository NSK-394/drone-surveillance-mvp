import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// The module holds its rate-limit state (`requestTimestamps`) at module
// scope with no exported reset function. A statically-imported binding
// can't be "reset" by vi.resetModules() alone, so each test dynamically
// re-imports the module after resetting the registry to get a fresh instance.
let rateLimit: typeof import("./rate-limit");

beforeEach(async () => {
  vi.resetModules();
  rateLimit = await import("./rate-limit");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("checkRateLimit", () => {
  it("allows requests up to the limit (5 per window)", () => {
    for (let i = 0; i < 5; i++) {
      expect(rateLimit.checkRateLimit()).toBe(true);
    }
  });

  it("blocks requests once the limit is exceeded", () => {
    for (let i = 0; i < 5; i++) {
      rateLimit.checkRateLimit();
    }
    expect(rateLimit.checkRateLimit()).toBe(false);
  });

  it("allows requests again after the time window passes", async () => {
    vi.useFakeTimers();

    for (let i = 0; i < 5; i++) {
      expect(rateLimit.checkRateLimit()).toBe(true);
    }
    expect(rateLimit.checkRateLimit()).toBe(false);

    // Must exceed the 60s window (not equal to it) — the source shifts out
    // timestamps with a strict `<` comparison against the cutoff, so
    // advancing by exactly 60_000ms would leave the oldest timestamp equal
    // to the cutoff and NOT evicted.
    vi.advanceTimersByTime(60_000 + 1);

    expect(rateLimit.checkRateLimit()).toBe(true);
  });
});
