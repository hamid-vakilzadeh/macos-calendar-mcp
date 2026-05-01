import { z } from "zod";
import { EventIdentifierSchema, CalendarIdentifierSchema } from "./ids.js";
import { AlarmSchema } from "./alarm.js";
import { RecurrenceRuleSchema } from "./recurrence.js";
import {
  AttendeeRoleSchema,
  AttendeeStatusSchema,
  EventAvailabilitySchema,
  EventStatusSchema,
} from "./enums.js";

export const AttendeeSchema = z.object({
  name: z.string().nullable(),
  email: z.string().email().nullable(),
  role: AttendeeRoleSchema,
  status: AttendeeStatusSchema,
  isCurrentUser: z.boolean(),
});

export const EventSchema = z.object({
  identifier: EventIdentifierSchema,
  calendarId: CalendarIdentifierSchema,
  title: z.string(),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  allDay: z.boolean(),
  timezone: z.string().nullable(),
  location: z.string().nullable(),
  notes: z.string().nullable(),
  url: z.string().url().nullable(),
  alarms: z.array(AlarmSchema),
  attendees: z.array(AttendeeSchema),
  recurrence: RecurrenceRuleSchema.nullable(),
  organizer: AttendeeSchema.nullable(),
  status: EventStatusSchema,
  availability: EventAvailabilitySchema,
  lastModified: z.iso.datetime().nullable(),
});

export type Event = z.infer<typeof EventSchema>;
export type Attendee = z.infer<typeof AttendeeSchema>;
