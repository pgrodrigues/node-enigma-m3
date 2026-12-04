import { applyOffsetToLetter, getLetterFromIndex } from "./utils";
import { Rotor, type RotorInterface } from "./rotor";
import type { LoggerInterface } from "./logger";

/**
 * Interface representing the default properties of a rotor for the Enigma machine.
 * @interface
 */
export interface AvailableRotor {
  ring: string;
  turnover: string[];
  type: string;
}

/**
 * Interface for rotor settings, representing the configuration of a rotor.
 * @interface
 */
export interface RotorSettingsInterface {
  offset: string | number;
  position: string | number;
  type: string;
}

/**
 * Interface for rotors, representing their properties and methods.
 * @interface
 */
export interface RotorsInterface {
  configure(rotorSettings?: RotorSettingsInterface[]): void;
  scramble(letter: string, rightToLeft: boolean): string;
}

/**
 * Class representing the rotor assembly in the Enigma machine.
 * @class
 */
export class Rotors implements RotorsInterface {
  private readonly AVAILABLE_ROTORS: AvailableRotor[] = [
    { ring: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", turnover: ["R"], type: "I" },
    { ring: "AJDKSIRUXBLHWTMCQGZNPYFVOE", turnover: ["F"], type: "II" },
    { ring: "BDFHJLCPRTXVZNYEIWGAKMUSQO", turnover: ["W"], type: "III" },
    { ring: "ESOVPZJAYQUIRHXLNFTGKDCMWB", turnover: ["K"], type: "IV" },
    { ring: "VZBRGITYUPSDNHLXAWMJQOFECK", turnover: ["A"], type: "V" },
    { ring: "JPGVOUMFYQBENHZRDKASXLICTW", turnover: ["A", "N"], type: "VI" },
    { ring: "NZJHGRCXMYSWBOUFAIVLPEKQDT", turnover: ["A", "N"], type: "VII" },
    { ring: "FKQHTLXOCBJSPDZRAMEWNIUYGV", turnover: ["A", "N"], type: "VIII" }
  ];

  private _logger: LoggerInterface;

  private _rotors: [RotorInterface, RotorInterface, RotorInterface] | [] = [];

  /**
   * Creates a new Rotors instance with the specified logger.
   *
   * @param {LoggerInterface} logger - The logger instance for logging rotor operations.
   */
  constructor(logger: LoggerInterface) {
    this._logger = logger;
  }

  /**
   * Validates and configures the rotor settings for the Enigma machine.
   *
   * @param {RotorSettingsInterface[] | undefined} rotorsSettings - An array of rotor settings.
   * @throws {Error} If the rotors settings do not allow to correctly configure the rotors.
   */
  configure(rotorsSettings?: RotorSettingsInterface[]): void {
    if (!rotorsSettings) {
      const errorMessage = "Rotors settings are missing";
      this._logger.error(errorMessage);
      throw new Error(errorMessage);
    }

    if (!Array.isArray(rotorsSettings)) {
      const errorMessage = "Rotors settings must be an array";
      this._logger.error(errorMessage);
      throw new Error(errorMessage);
    }

    if (
      rotorsSettings.length !== 3 ||
      !rotorsSettings.every(
        (s) =>
          Object.prototype.hasOwnProperty.call(s, "offset") &&
          Object.prototype.hasOwnProperty.call(s, "position") &&
          Object.prototype.hasOwnProperty.call(s, "type")
      )
    ) {
      const errorMessage =
        "Rotors settings must include the ring offset, position and type of the three rotors";
      this._logger.error(errorMessage);
      throw new Error(errorMessage);
    }

    // Define the rotors
    const rotors: RotorInterface[] = [];
    rotorsSettings.forEach((rs) => {
      const rotor: AvailableRotor | undefined = this.AVAILABLE_ROTORS.find(
        (availableRotor) => availableRotor.type === rs.type
      );
      let offset: string;
      let position: string;

      if (!rotor) {
        const errorMessage = `Invalid rotor type: ${rs.type}`;
        this._logger.error(errorMessage);
        throw new Error(errorMessage);
      }

      if (rotors.some((r) => r.type === rs.type)) {
        const errorMessage = `There can't be multiple rotors of the same type: ${rs.type}`;
        this._logger.error(errorMessage);
        throw new Error(errorMessage);
      }

      if (typeof rs.position === "string" && /^[A-Z]$/.test(rs.position)) {
        position = rs.position;
      } else if (typeof rs.position === "number" && rs.position > 0 && rs.position < 27) {
        position = getLetterFromIndex(rs.position - 1);
      } else {
        const errorMessage = "Invalid rotor position";
        this._logger.error(errorMessage);
        throw new Error(errorMessage);
      }

      if (typeof rs.offset === "string" && /^[A-Z]$/.test(rs.offset)) {
        offset = rs.offset;
      } else if (typeof rs.offset === "number" && rs.offset > 0 && rs.offset < 27) {
        offset = getLetterFromIndex(rs.offset - 1);
      } else {
        const errorMessage = "Invalid rotor ring offset";
        this._logger.error(errorMessage);
        throw new Error(errorMessage);
      }

      rotors.push(
        new Rotor(offset, position, rotor.ring, rotor.turnover, rotor.type, this._logger)
      );
    });

    this._rotors = [...rotors].reverse() as [RotorInterface, RotorInterface, RotorInterface];
  }

  /**
   * Scrambles an input letter using the configured rotors.
   *
   * @param {string} letter - The input letter to be scrambled.
   * @param {boolean} rightToLeft - If `true`, the scrambling is done from right to left; if `false`, from left to right.
   * @returns {string} The scrambled output letter.
   * @throws {Error} If the rotors are not correctly configured.
   */
  scramble(letter: string, rightToLeft: boolean): string {
    if (this._rotors.length !== 3) {
      const errorMessage = "Exactly 3 rotors must be configured";
      this._logger.error(errorMessage);
      throw new Error(errorMessage);
    }

    // Extract the rotors after validating their number
    const [rightRotor, middleRotor, leftRotor] = this._rotors;

    let outputLetter = letter;

    this._logger.info(
      `Current positions: [${leftRotor.position}] [${middleRotor.position}] [${rightRotor.position}]`
    );

    if (rightToLeft) {
      // During right-to-left flow, the rotors are stepped before each letter is encrypted.
      //
      // Standard Enigma stepping:
      // - The right rotor always steps.
      // - If the middle rotor is at its notch, it steps and also steps the left rotor
      //   (this is the cause of the "double stepping" anomaly).
      // - Otherwise, if the right rotor is at its notch, the middle rotor steps.
      // - The middle rotor never steps twice during the same key press.
      //
      // The `turnover` value is the letter *after* the notch, so a rotor is at its notch
      // when applying an offset of 1 to its current position yields a turnover letter.
      const middleAtNotch = middleRotor.turnover.includes(
        applyOffsetToLetter(middleRotor.position, 1)
      );
      const rightAtNotch = rightRotor.turnover.includes(
        applyOffsetToLetter(rightRotor.position, 1)
      );

      if (middleAtNotch) {
        this._logger.info(`[Rotor ${middleRotor.type}] turnover position`);
        middleRotor.step();
        leftRotor.step();
      } else if (rightAtNotch) {
        this._logger.info(`[Rotor ${rightRotor.type}] turnover position`);
        middleRotor.step();
      }

      rightRotor.step();

      outputLetter = rightRotor.scramble(outputLetter, rightToLeft);
      outputLetter = middleRotor.scramble(outputLetter, rightToLeft);
      outputLetter = leftRotor.scramble(outputLetter, rightToLeft);
    } else {
      outputLetter = leftRotor.scramble(outputLetter, rightToLeft);
      outputLetter = middleRotor.scramble(outputLetter, rightToLeft);
      outputLetter = rightRotor.scramble(outputLetter, rightToLeft);
    }

    return outputLetter;
  }
}
