import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";
import { SilentLogger } from "../src/logger";
import { Rotor } from "../src/rotor";

vi.mock("../src/logger");

describe("Rotor", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  describe("constructor and getters", () => {
    test("Should set the initial values using the constructor and getters should work correctly", () => {
      const logger = new SilentLogger();
      const rotor = new Rotor("A", "A", "EKMFLGDQVZNTOWYHXUSPAIBRCJ", ["Q"], "I", logger);

      expect(rotor.position).toBe("A");
      expect(rotor.stepCount).toBe(0);
      expect(rotor.turnover).toEqual(["Q"]);
      expect(rotor.type).toBe("I");
    });
  });

  describe("scramble", () => {
    test("Should perform the scrambling of a letter from right to left", () => {
      const logger = new SilentLogger();
      const rotor = new Rotor("A", "A", "EKMFLGDQVZNTOWYHXUSPAIBRCJ", ["Q"], "I", logger);

      expect(rotor.scramble("A", true)).toBe("E");
    });

    test("Should perform the scrambling from left to right", () => {
      const logger = new SilentLogger();
      const rotor = new Rotor("A", "A", "EKMFLGDQVZNTOWYHXUSPAIBRCJ", ["Q"], "I", logger);

      expect(rotor.scramble("A", false)).toBe("U");
    });
  });

  describe("step", () => {
    test("Should perform the stepping of the rotor", () => {
      const logger = new SilentLogger();
      const rotor = new Rotor("A", "A", "EKMFLGDQVZNTOWYHXUSPAIBRCJ", ["Q"], "I", logger);

      rotor.step();

      expect(rotor.position).toBe("B");
      expect(rotor.stepCount).toBe(1);
    });
  });
});
