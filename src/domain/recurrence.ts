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

export const RecurrenceRuleSchema = z
  .object({
    frequency: FrequencySchema,
    interval: z.number().int().min(1).default(1),
    daysOfWeek: z.array(RecurrenceDayOfWeekSchema).optional(),
    daysOfMonth: z.array(dayOfMonth).optional(),
    monthsOfYear: z.array(monthOfYear).optional(),
    weeksOfYear: z.array(weekOfYear).optional(),
    daysOfYear: z.array(dayOfYear).optional(),
    setPositions: z.array(setPosition).optional(),
    end: RecurrenceEndSchema.default({ kind: "never" }),
  })
  .superRefine((data, ctx) => {
    // daysOfWeek: invalid for daily.
    if (data.daysOfWeek && data.daysOfWeek.length > 0 && data.frequency === "daily") {
      ctx.addIssue({
        code: "custom",
        message: "daysOfWeek is not valid for daily recurrences",
        path: ["daysOfWeek"],
      });
    }
    // daysOfMonth: monthly only.
    if (data.daysOfMonth && data.daysOfMonth.length > 0 && data.frequency !== "monthly") {
      ctx.addIssue({
        code: "custom",
        message: `daysOfMonth is only valid for monthly recurrences (got "${data.frequency}")`,
        path: ["daysOfMonth"],
      });
    }

    // monthsOfYear: yearly only.
    if (data.monthsOfYear && data.monthsOfYear.length > 0 && data.frequency !== "yearly") {
      ctx.addIssue({
        code: "custom",
        message: `monthsOfYear is only valid for yearly recurrences (got "${data.frequency}")`,
        path: ["monthsOfYear"],
      });
    }

    // weeksOfYear and daysOfYear: yearly only. (These are scoped out of v1 at the
    // tool boundary, but the schema accepts them — enforce frequency anyway.)
    if (data.weeksOfYear && data.weeksOfYear.length > 0 && data.frequency !== "yearly") {
      ctx.addIssue({
        code: "custom",
        message: `weeksOfYear is only valid for yearly recurrences (got "${data.frequency}")`,
        path: ["weeksOfYear"],
      });
    }
    if (data.daysOfYear && data.daysOfYear.length > 0 && data.frequency !== "yearly") {
      ctx.addIssue({
        code: "custom",
        message: `daysOfYear is only valid for yearly recurrences (got "${data.frequency}")`,
        path: ["daysOfYear"],
      });
    }

    // daysOfWeek ordinals: must be 0 for weekly recurrences. EKRecurrenceDayOfWeek
    // weekNumber 0 means "any week"; non-zero is "the Nth occurrence within the
    // recurrence period," which doesn't make sense weekly.
    if (data.frequency === "weekly" && data.daysOfWeek) {
      data.daysOfWeek.forEach((d, i) => {
        if (d.ordinal !== 0) {
          ctx.addIssue({
            code: "custom",
            message: "weekly recurrences cannot use day-of-week ordinals (must be 0)",
            path: ["daysOfWeek", i, "ordinal"],
          });
        }
      });
    }

    // setPositions requires at least one BY* field to operate over.
    if (data.setPositions && data.setPositions.length > 0) {
      const hasAnyBy =
        (data.daysOfWeek && data.daysOfWeek.length > 0) ||
        (data.daysOfMonth && data.daysOfMonth.length > 0) ||
        (data.monthsOfYear && data.monthsOfYear.length > 0) ||
        (data.weeksOfYear && data.weeksOfYear.length > 0) ||
        (data.daysOfYear && data.daysOfYear.length > 0);
      if (!hasAnyBy) {
        ctx.addIssue({
          code: "custom",
          message:
            "setPositions requires at least one of: daysOfWeek, daysOfMonth, " +
            "monthsOfYear, weeksOfYear, daysOfYear",
          path: ["setPositions"],
        });
      }
    }
  });

export type RecurrenceDayOfWeek = z.infer<typeof RecurrenceDayOfWeekSchema>;
export type RecurrenceRule = z.infer<typeof RecurrenceRuleSchema>;
export type RecurrenceEnd = z.infer<typeof RecurrenceEndSchema>;
