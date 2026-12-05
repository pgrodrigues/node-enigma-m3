import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";
import { Enigma } from "../src/enigma";
import { ConsoleLogger, SilentLogger } from "../src/logger";
import { Plugboard } from "../src/plugboard";
import { Reflector } from "../src/reflector";
import { Rotors } from "../src/rotors";

vi.mock("../src/logger");
vi.mock("../src/plugboard");
vi.mock("../src/reflector");
vi.mock("../src/rotors");

describe("Enigma", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  describe("configure", () => {
    test("Should initialize the plugboard, reflector and rotors during initialization stage", () => {
      const enigma = new Enigma();

      expect(enigma).toBeDefined();
      expect(SilentLogger).toHaveBeenCalledTimes(1);
      expect(Plugboard).toHaveBeenCalledTimes(1);
      expect(Reflector).toHaveBeenCalledTimes(1);
      expect(Rotors).toHaveBeenCalledTimes(1);
    });

    test("Should use the provided logger for the plugboard, reflector and rotors", () => {
      const logger = new ConsoleLogger();
      const enigma = new Enigma({ logger });

      expect(enigma).toBeDefined();
      expect(SilentLogger).not.toHaveBeenCalled();
      expect(Plugboard).toHaveBeenCalledWith(logger);
      expect(Reflector).toHaveBeenCalledWith(logger);
      expect(Rotors).toHaveBeenCalledWith(logger);
    });

    test("Should configure the plugboard, reflector and rotors during configuration stage", () => {
      const plugboardSpy = vi
        .spyOn(Plugboard.prototype, "configure")
        .mockImplementation(() => "Plugboard configure method");
      const reflectorSpy = vi
        .spyOn(Reflector.prototype, "configure")
        .mockImplementation(() => "Reflector configure method");
      const rotorsSpy = vi
        .spyOn(Rotors.prototype, "configure")
        .mockImplementation(() => "Rotors configure method");
      const enigma = new Enigma();
      const settings = {
        plugboard: [],
        reflector: "B",
        rotors: [
          { offset: "A", position: "A", type: "I" },
          { offset: "A", position: "A", type: "II" },
          { offset: "A", position: "A", type: "III" }
        ]
      };

      enigma.configure(settings);

      expect(plugboardSpy).toHaveBeenCalledWith(settings.plugboard);
      expect(reflectorSpy).toHaveBeenCalledWith(settings.reflector);
      expect(rotorsSpy).toHaveBeenCalledWith(settings.rotors);
    });
  });

  describe("cypher", () => {
    test("Should throw an error when cyphering an invalid character", () => {
      const enigma = new Enigma();
      const character = "Ç";
      const settings = {
        plugboard: [],
        reflector: "B",
        rotors: [
          { offset: "A", position: "A", type: "I" },
          { offset: "A", position: "A", type: "II" },
          { offset: "A", position: "A", type: "III" }
        ]
      };

      enigma.configure(settings);

      expect(() => enigma.cypher(character)).toThrow(
        new Error(`Invalid character "${character}" found in position "0"`)
      );
    });
  });
});
