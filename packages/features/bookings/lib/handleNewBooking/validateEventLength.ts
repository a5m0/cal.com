import type { Logger } from "tslog";

import dayjs from "@calcom/dayjs";
import { HttpError } from "@calcom/lib/http-error";
import { withReporting } from "@calcom/lib/sentryWrapper";

type MultiDayConfig = {
  enabled: boolean;
  numberOfDays: number;
};

type Props = {
  reqBodyStart: string;
  reqBodyEnd: string;
  eventTypeMultipleDuration?: number[];
  eventTypeMultiDayConfig?: MultiDayConfig;
  eventTypeLength: number;
  logger: Logger<unknown>;
};

// Define the function with underscore prefix
const _validateEventLength = ({
  reqBodyStart,
  reqBodyEnd,
  eventTypeMultipleDuration,
  eventTypeMultiDayConfig,
  eventTypeLength,
  logger,
}: Props) => {
  const reqEventLength = dayjs(reqBodyEnd).diff(dayjs(reqBodyStart), "minutes");

  // Determine valid event lengths based on configuration priority:
  // 1. Multi-day enabled: use numberOfDays × 24 × 60 minutes
  // 2. Multiple durations: use provided array
  // 3. Single duration: use eventTypeLength
  let validEventLengths: number[];

  if (eventTypeMultiDayConfig?.enabled && eventTypeMultiDayConfig.numberOfDays > 0) {
    const multiDayDurationMinutes = eventTypeMultiDayConfig.numberOfDays * 24 * 60;
    validEventLengths = [multiDayDurationMinutes];
  } else if (eventTypeMultipleDuration?.length) {
    validEventLengths = eventTypeMultipleDuration;
  } else {
    validEventLengths = [eventTypeLength];
  }

  if (!validEventLengths.includes(reqEventLength)) {
    const isMultiDay = eventTypeMultiDayConfig?.enabled;
    const errorMessage = isMultiDay
      ? `Invalid event length for multi-day booking. Expected ${eventTypeMultiDayConfig?.numberOfDays} day(s).`
      : "Invalid event length";
    logger.warn({ message: `NewBooking: ${errorMessage}`, reqEventLength, validEventLengths });
    throw new HttpError({ statusCode: 400, message: errorMessage });
  }
};

export const validateEventLength = withReporting(_validateEventLength, "validateEventLength");
