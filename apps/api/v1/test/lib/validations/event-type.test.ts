import { describe, expect, it } from "vitest";

import {
  schemaEventTypeCreateBodyParams,
  schemaEventTypeEditBodyParams,
} from "../../../lib/validations/event-type";

describe("Event Type Validation Schemas", () => {
  describe("schemaEventTypeCreateBodyParams", () => {
    const validBase = {
      title: "Test Event",
      slug: "test-event",
      length: 60,
    };

    it("should accept standard event length", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse(validBase);
      expect(result.success).toBe(true);
    });

    it("should reject length exceeding MAX_EVENT_DURATION_MINUTES without multi-day config", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse({
        ...validBase,
        length: 2880, // 2 days in minutes, exceeds 1440
      });
      expect(result.success).toBe(false);
    });

    it("should accept multi-day length when metadata.multiDayConfig.enabled is true", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse({
        ...validBase,
        length: 4320, // 3 days in minutes
        metadata: {
          multiDayConfig: {
            enabled: true,
            numberOfDays: 3,
          },
        },
      });
      expect(result.success).toBe(true);
    });

    it("should reject multi-day length when metadata.multiDayConfig.enabled is false", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse({
        ...validBase,
        length: 4320,
        metadata: {
          multiDayConfig: {
            enabled: false,
            numberOfDays: 3,
          },
        },
      });
      expect(result.success).toBe(false);
    });

    it("should reject length exceeding MAX_MULTI_DAY_EVENT_DURATION_MINUTES even with multi-day config", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse({
        ...validBase,
        length: 50000, // exceeds 43200 (30 days)
        metadata: {
          multiDayConfig: {
            enabled: true,
            numberOfDays: 35,
          },
        },
      });
      expect(result.success).toBe(false);
    });

    it("should accept length at exactly MAX_EVENT_DURATION_MINUTES without multi-day config", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse({
        ...validBase,
        length: 1440,
      });
      expect(result.success).toBe(true);
    });

    it("should reject length below MIN_EVENT_DURATION_MINUTES", () => {
      const result = schemaEventTypeCreateBodyParams.safeParse({
        ...validBase,
        length: 0,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("schemaEventTypeEditBodyParams", () => {
    it("should accept valid length update", () => {
      const result = schemaEventTypeEditBodyParams.safeParse({
        length: 60,
      });
      expect(result.success).toBe(true);
    });

    it("should reject length below MIN_EVENT_DURATION_MINUTES", () => {
      const result = schemaEventTypeEditBodyParams.safeParse({
        length: 0,
      });
      expect(result.success).toBe(false);
    });

    it("should reject negative length", () => {
      const result = schemaEventTypeEditBodyParams.safeParse({
        length: -10,
      });
      expect(result.success).toBe(false);
    });

    it("should reject length exceeding MAX_MULTI_DAY_EVENT_DURATION_MINUTES", () => {
      const result = schemaEventTypeEditBodyParams.safeParse({
        length: 50000, // exceeds 43200
      });
      expect(result.success).toBe(false);
    });

    it("should accept length at MAX_MULTI_DAY_EVENT_DURATION_MINUTES", () => {
      const result = schemaEventTypeEditBodyParams.safeParse({
        length: 43200, // exactly 30 days
      });
      expect(result.success).toBe(true);
    });
  });
});
