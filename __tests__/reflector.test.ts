import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";
import { SilentLogger } from "../src/logger";
import { Reflector } from "../src/reflector";

vi.mock("../src/logger");

describe("Reflector", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  describe("configure", () => {
    test("Should throw an error when configuring a reflector without settings", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);

      expect(() => reflector.configure(undefined)).toThrow(
        new Error("Reflector settings are missing")
      );
    });

    test("Should throw an error when configuring a reflector of an invalid type", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);
      const invalidType = "invalidType";

      expect(() => reflector.configure(invalidType)).toThrow(
        new Error(`Invalid reflector type: ${invalidType}`)
      );
    });

    test("Should not throw an error when configuring a reflector of a valid type", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);

      expect(() => reflector.configure("B")).not.toThrow();
    });
  });

  describe("scramble", () => {
    test("Should throw an error when trying to scramble without setting the reflector", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);

      expect(() => reflector.scramble("A")).toThrow(new Error("Reflector not configured"));
    });

    test("Should return the input letter if no pair is found", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);

      reflector.configure("B");

      expect(reflector.scramble("Ç")).toBe("Ç");
    });

    test("Should return the second letter of the pair for a given first letter", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);

      reflector.configure("B");

      expect(reflector.scramble("A")).toBe("Y");
    });

    test("Should return the first letter of the pair for a given second letter", () => {
      const logger = new SilentLogger();
      const reflector = new Reflector(logger);

      reflector.configure("B");

      expect(reflector.scramble("Y")).toBe("A");
    });
  });
});
