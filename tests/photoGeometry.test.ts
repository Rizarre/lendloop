import { describe, expect, it } from "vitest";
import { fitWithin } from "../lib/images/photoGeometry";

describe("sizing a photo before upload", () => {
  it("shrinks a wide photo to the longest edge allowed, keeping its shape", () => {
    expect(fitWithin({ width: 4000, height: 3000 }, 1600)).toEqual({ width: 1600, height: 1200 });
  });

  it("shrinks a tall photo by its height", () => {
    expect(fitWithin({ width: 3000, height: 4000 }, 1600)).toEqual({ width: 1200, height: 1600 });
  });

  it("never enlarges a small photo", () => {
    expect(fitWithin({ width: 800, height: 600 }, 1600)).toEqual({ width: 800, height: 600 });
  });

  it("rounds to whole pixels", () => {
    expect(fitWithin({ width: 1000, height: 333 }, 500)).toEqual({ width: 500, height: 167 });
  });
});
