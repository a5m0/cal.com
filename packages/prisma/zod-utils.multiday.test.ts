import { describe, expect, it } from "vitest";
import { EventTypeMetaDataSchema } from "./zod-utils";

describe("EventTypeMetaDataSchema - Multi-Day Config", () => {
  describe("Valid multi-day configurations", () => {
    it("should accept valid multi-day config with 1 day", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: 1,
        },
      });

      expect(result.success).toBe(true);
    });

    it("should accept valid multi-day config with 30 days", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: 30,
        },
      });

      expect(result.success).toBe(true);
    });

    it("should accept multi-day config with mid-range value", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: false,
          numberOfDays: 15,
        },
      });

      expect(result.success).toBe(true);
    });

    it("should accept null metadata", () => {
      const result = EventTypeMetaDataSchema.safeParse(null);
      expect(result.success).toBe(true);
    });

    it("should accept metadata without multiDayConfig", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multipleDuration: [30, 60, 90],
      });

      expect(result.success).toBe(true);
    });
  });

  describe("Invalid multi-day configurations", () => {
    it("should reject numberOfDays less than 1", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: 0,
        },
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("numberOfDays");
      }
    });

    it("should reject numberOfDays greater than 30", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: 31,
        },
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("numberOfDays");
      }
    });

    it("should reject negative numberOfDays", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: -5,
        },
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("numberOfDays");
      }
    });

    it("should reject decimal numberOfDays due to .int() constraint", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: 2.5,
        },
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("numberOfDays");
        expect(result.error.issues[0].message).toContain("integer");
      }
    });

    it("should reject missing enabled field", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          numberOfDays: 5,
        },
      });

      expect(result.success).toBe(false);
    });

    it("should reject missing numberOfDays field", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
        },
      });

      expect(result.success).toBe(false);
    });

    it("should reject non-boolean enabled field", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: "true",
          numberOfDays: 5,
        },
      });

      expect(result.success).toBe(false);
    });

    it("should reject non-number numberOfDays field", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: "5",
        },
      });

      expect(result.success).toBe(false);
    });
  });

  describe("Compatibility with other metadata fields", () => {
    it("should accept multi-day config alongside other metadata fields", () => {
      const result = EventTypeMetaDataSchema.safeParse({
        multiDayConfig: {
          enabled: true,
          numberOfDays: 3,
        },
        additionalNotesRequired: true,
        disableSuccessPage: false,
        apps: {
          stripe: {
            enabled: true,
          },
        },
      });

      expect(result.success).toBe(true);
    });
  });
});
