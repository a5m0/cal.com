import { describe, expect, it, vi } from "vitest";
import dayjs from "@calcom/dayjs";
import { HttpError } from "@calcom/lib/http-error";
import { validateEventLength } from "./validateEventLength";

describe("validateEventLength", () => {
  const mockLogger = {
    warn: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  } as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Single Duration Mode", () => {
    it("should accept booking with correct single duration", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(30, "minutes").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 30,
          logger: mockLogger,
        });
      }).not.toThrow();
    });

    it("should reject booking with incorrect duration", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(45, "minutes").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 30,
          logger: mockLogger,
        });
      }).toThrow(HttpError);
    });
  });

  describe("Multiple Duration Mode", () => {
    it("should accept booking with one of the multiple duration options", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(45, "minutes").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeMultipleDuration: [15, 30, 45, 60],
          eventTypeLength: 30,
          logger: mockLogger,
        });
      }).not.toThrow();
    });

    it("should reject booking with duration not in multiple duration options", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(90, "minutes").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeMultipleDuration: [15, 30, 45, 60],
          eventTypeLength: 30,
          logger: mockLogger,
        });
      }).toThrow(HttpError);
    });
  });

  describe("Multi-Day Mode", () => {
    it("should accept booking with correct multi-day duration (1 day)", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(1, "day").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 1440,
          eventTypeMultiDayConfig: {
            enabled: true,
            numberOfDays: 1,
          },
          logger: mockLogger,
        });
      }).not.toThrow();
    });

    it("should accept booking with correct multi-day duration (3 days)", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(3, "days").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 4320,
          eventTypeMultiDayConfig: {
            enabled: true,
            numberOfDays: 3,
          },
          logger: mockLogger,
        });
      }).not.toThrow();
    });

    it("should reject booking with incorrect multi-day duration", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(2, "days").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 4320,
          eventTypeMultiDayConfig: {
            enabled: true,
            numberOfDays: 3,
          },
          logger: mockLogger,
        });
      }).toThrow(HttpError);
    });

    it("should accept booking with maximum multi-day duration (30 days)", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(30, "days").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 43200,
          eventTypeMultiDayConfig: {
            enabled: true,
            numberOfDays: 30,
          },
          logger: mockLogger,
        });
      }).not.toThrow();
    });

    it("should prioritize multi-day config over multiple durations", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(2, "days").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeMultipleDuration: [30, 60, 90],
          eventTypeLength: 30,
          eventTypeMultiDayConfig: {
            enabled: true,
            numberOfDays: 2,
          },
          logger: mockLogger,
        });
      }).not.toThrow();
    });
  });

  describe("Error Handling", () => {
    it("should log warning when validation fails", () => {
      const start = dayjs().toISOString();
      const end = dayjs().add(45, "minutes").toISOString();

      expect(() => {
        validateEventLength({
          reqBodyStart: start,
          reqBodyEnd: end,
          eventTypeLength: 30,
          logger: mockLogger,
        });
      }).toThrow();

      expect(mockLogger.warn).toHaveBeenCalledWith({
        message: "NewBooking: Invalid event length",
      });
    });
  });
});
