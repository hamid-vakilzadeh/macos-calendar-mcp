import { z } from "zod";
import { FrequencySchema, WeekdaySchema } from "./enums.js";

// Reject zero in BYxxx integer fields per RFC 5545.
const nonZero = (msg: string) => (n: number) => n !== 0 || msg;

const dayOfMonth = z
  .number()
  .int()
  .min(-31)
  .max(31)
  .refine((n) => n !== 0, {
    message: "daysOfMonth: 0 is not a valid value (use 1..31 or -1..-31)",
  });

const monthOfYear = z.number().int().min(1).max(12);

const weekOfYear = z
  .number()
  .int()
  .min(-53)
  .max(53)
  .refine((n) => n !== 0, {
    message: "weeksOfYear: 0 is not a valid value (use 1..53 or -1..-53)",
  });

const dayOfYear = z
  .number()
  .int()
  .min(-366)
  .max(366)
  .refine((n) => n !== 0, {
    message: "daysOfYear: 0 is not a valid value (use 1..366 or -1..-366)",
  });

const setPosition = z
  .number()
  .int()
  .min(-366)
  .max(366)
  .refine((n) => n !== 0, { message: "setPositions: 0 is not a valid value" });

// EKRecurrenceDayOfWeek: weekday + ordinal (0 = "any week" for weekly,
// or specific week ordinal for monthly/yearly).
export const RecurrenceDayOfWeekSchema = z.object({
  day: WeekdaySchema,
  ordinal: z.number().int().min(-53).max(53).default(0),
});

const RecurrenceEndSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("never") }),
  z.object({ kind: z.literal("after"), count: z.number().int().min(1) }),
  z.object({ kind: z.literal("until"), date: z.iso.datetime() }),
]);

export const RecurrenceRuleSchema = z.object({
  frequency: FrequencySchema,
  interval: z.number().int().min(1).default(1),
  daysOfWeek: z.array(RecurrenceDayOfWeekSchema).optional(),
  daysOfMonth: z.array(dayOfMonth).optional(),
  monthsOfYear: z.array(monthOfYear).optional(),
  weeksOfYear: z.array(weekOfYear).optional(),
  daysOfYear: z.array(dayOfYear).optional(),
  setPositions: z.array(setPosition).optional(),
  end: RecurrenceEndSchema.default({ kind: "never" }),
});

export type RecurrenceDayOfWeek = z.infer<typeof RecurrenceDayOfWeekSchema>;
export type RecurrenceRule = z.infer<typeof RecurrenceRuleSchema>;
export type RecurrenceEnd = z.infer<typeof RecurrenceEndSchema>;
