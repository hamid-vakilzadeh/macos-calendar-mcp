import { z } from "zod";
import { CalendarIdentifierSchema } from "./ids.js";
import { AlarmSchema } from "./alarm.js";
import { RecurrenceRuleSchema } from "./recurrence.js";
import { EventAvailabilitySchema } from "./enums.js";

function fieldUpdate<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("unchanged") }),
    z.object({ kind: z.literal("set"), value: valueSchema }),
    z.object({ kind: z.literal("clear") }),
  ]);
}

function nonClearableFieldUpdate<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("unchanged") }),
    z.object({ kind: z.literal("set"), value: valueSchema }),
  ]);
}

const UNCHANGED = { kind: "unchanged" } as const;

// Note: attendees are NOT included for the same reason as create-event.
export const UpdateEventRequestSchema = z.object({
  title: nonClearableFieldUpdate(z.string().min(1)).default(UNCHANGED),
  startTime: nonClearableFieldUpdate(z.iso.datetime()).default(UNCHANGED),
  endTime: nonClearableFieldUpdate(z.iso.datetime()).default(UNCHANGED),
  calendarId: nonClearableFieldUpdate(CalendarIdentifierSchema).default(UNCHANGED),
  allDay: nonClearableFieldUpdate(z.boolean()).default(UNCHANGED),
  timezone: fieldUpdate(z.string()).default(UNCHANGED),
  location: fieldUpdate(z.string()).default(UNCHANGED),
  notes: fieldUpdate(z.string()).default(UNCHANGED),
  url: fieldUpdate(z.url()).default(UNCHANGED),
  alarms: nonClearableFieldUpdate(z.array(AlarmSchema)).default(UNCHANGED),
  recurrence: fieldUpdate(RecurrenceRuleSchema).default(UNCHANGED),
  availability: nonClearableFieldUpdate(EventAvailabilitySchema).default(UNCHANGED),
});

export type UpdateEventRequest = z.infer<typeof UpdateEventRequestSchema>;
