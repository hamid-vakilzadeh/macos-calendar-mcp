import { z } from "zod";
import { CalendarIdentifierSchema } from "./ids.js";
import { AlarmSchema } from "./alarm.js";
import { RecurrenceRuleSchema } from "./recurrence.js";
import { EventAvailabilitySchema } from "./enums.js";

// Note: attendees are NOT included. EventKit does not allow adding
// participants to an event — `EKEvent.attendees` is read-only.
export const CreateEventRequestSchema = z
  .object({
    title: z.string().min(1),
    startTime: z.iso.datetime(),
    endTime: z.iso.datetime(),
    calendarId: CalendarIdentifierSchema,
    allDay: z.boolean().default(false),
    timezone: z.string().optional(),
    location: z.string().optional(),
    notes: z.string().optional(),
    url: z.string().url().optional(),
    alarms: z.array(AlarmSchema).default([]),
    recurrence: RecurrenceRuleSchema.optional(),
    availability: EventAvailabilitySchema.optional(),
  })
  .refine((data) => new Date(data.endTime).getTime() >= new Date(data.startTime).getTime(), {
    message: "endTime must be at or after startTime",
    path: ["endTime"],
  });

export type CreateEventRequest = z.infer<typeof CreateEventRequestSchema>;
