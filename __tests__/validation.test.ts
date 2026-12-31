import { describe, it, expect } from "@jest/globals";
import { PolygonGenerator, PolygonFormat } from "../src";

describe("PolygonGenerator defaults and validation", () => {
  it("works with no options at all", () => {
    const result = new PolygonGenerator().generate(32, 34, 1, 4);

    expect(result).toHaveLength(5);
    expect(result[0]).toEqual(result[4]);
  });

  it("rejects an unknown format with a clear error", () => {
    const generator = new PolygonGenerator({ format: 99 as PolygonFormat });

    expect(() => generator.generate(32, 34, 1, 4)).toThrow(RangeError);
    expect(() => generator.generate(32, 34, 1, 4)).toThrow(/Unknown format/);
  });

  it("rejects a non-function customFormatter", () => {
    expect(
      () => new PolygonGenerator({ customFormatter: "nope" as never })
    ).toThrow(TypeError);
  });

  it.each([
    ["lat above 90", () => new PolygonGenerator().generate(91, 34, 1, 4)],
    ["lat NaN", () => new PolygonGenerator().generate(NaN, 34, 1, 4)],
    ["lon above 180", () => new PolygonGenerator().generate(32, 181, 1, 4)],
    ["lon infinite", () => new PolygonGenerator().generate(32, Infinity, 1, 4)],
    ["negative radius", () => new PolygonGenerator().generate(32, 34, -1, 4)],
    ["radius NaN", () => new PolygonGenerator().generate(32, 34, NaN, 4)],
    ["zero points", () => new PolygonGenerator().generate(32, 34, 1, 0)],
    ["two points", () => new PolygonGenerator().generate(32, 34, 1, 2)],
    ["fractional points", () => new PolygonGenerator().generate(32, 34, 1, 2.5)],
    ["points NaN", () => new PolygonGenerator().generate(32, 34, 1, NaN)],
  ])("rejects %s", (_label, run) => {
    expect(run).toThrow(RangeError);
  });

  it("still accepts boundary values", () => {
    expect(new PolygonGenerator({ randomize: false }).generate(90, 180, 0, 3)).toHaveLength(4);
    expect(new PolygonGenerator({ randomize: false }).generate(-90, -180, 0, 3)).toHaveLength(4);
  });
});
