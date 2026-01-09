import type { Logger } from "tslog";

import dayjs from "@calcom/dayjs";
import { HttpError } from "@calcom/lib/http-error";
import { withReporting } from "@calcom/lib/sentryWrapper";

type Props = {
  reqBodyStart: string;
  reqBodyEnd: string;
  eventTypeMultipleDuration?: number[];
  eventTypeLength: number;
  eventTypeMultiDayConfig?: {
    enabled: boolean;
    numberOfDays: number;
  };
  logger: Logger<unknown>;
};

// Define the function with underscore prefix
const _validateEventLength = ({
  reqBodyStart,
  reqBodyEnd,
  eventTypeMultipleDuration,
  eventTypeLength,
  eventTypeMultiDayConfig,
  logger,
}: Props) => {
  const reqEventLength = dayjs(reqBodyEnd).diff(dayjs(reqBodyStart), "minutes");

  // Calculate valid event lengths based on configuration
  let validEventLengths: number[];

  if (eventTypeMultiDayConfig?.enabled) {
    // For multi-day bookings, the valid duration is numberOfDays * 24 hours * 60 minutes
    const multiDayDurationInMinutes = eventTypeMultiDayConfig.numberOfDays * 24 * 60;
    validEventLengths = [multiDayDurationInMinutes];
  } else if (eventTypeMultipleDuration?.length) {
    // For multiple duration options
    validEventLengths = eventTypeMultipleDuration;
  } else {
    // For single duration
    validEventLengths = [eventTypeLength];
  }

  if (!validEventLengths.includes(reqEventLength)) {
    logger.warn({ message: "NewBooking: Invalid event length" });
    throw new HttpError({ statusCode: 400, message: "Invalid event length" });
  }
};

export const validateEventLength = withReporting(_validateEventLength, "validateEventLength");
