import { afterEach, describe, expect, test, vi } from "vitest";
import { ConsoleLogger, SilentLogger } from "../src/logger";

describe("ConsoleLogger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("error", () => {
    test("Should log error messages", () => {
      const logSpy = vi.spyOn(console, "error");
      const logger = new ConsoleLogger();
      const message = "Test message";

      logger.error(message);

      expect(logSpy).toHaveBeenCalledWith(message);
    });
  });

  describe("info", () => {
    test("Should log info messages", () => {
      const logSpy = vi.spyOn(console, "info");
      const logger = new ConsoleLogger();
      const message = "Test message";

      logger.info(message);

      expect(logSpy).toHaveBeenCalledWith(message);
    });
  });
});

describe("SilentLogger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("error", () => {
    test("Should not log error messages", () => {
      const logSpy = vi.spyOn(console, "error");
      const logger = new SilentLogger();
      const message = "Test message";

      logger.error(message);

      expect(logSpy).not.toHaveBeenCalled();
    });
  });

  describe("info", () => {
    test("Should not log info messages", () => {
      const logSpy = vi.spyOn(console, "info");
      const logger = new SilentLogger();
      const message = "Test message";

      logger.info(message);

      expect(logSpy).not.toHaveBeenCalled();
    });
  });
});
