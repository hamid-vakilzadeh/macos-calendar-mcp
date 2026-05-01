import { z } from "zod";

// Three flavors of EKAlarm:
// - "timed": relative offset, expressed in minutes-before for timed events
// - "allDay": relative offset, expressed in days-before for all-day events,
//             with a wall-clock hour to fire on that day (default 9 AM)
// - "absolute": fires at a specific datetime, regardless of event time
export const AlarmSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("timed"),
    minutesBefore: z.number().int().min(0),
  }),
  z.object({
    kind: z.literal("allDay"),
    daysBefore: z.number().int().min(0),
    hourOfDay: z.number().int().min(0).max(23).default(9),
  }),
  z.object({
    kind: z.literal("absolute"),
    date: z.iso.datetime(),
  }),
]);

export type Alarm = z.infer<typeof AlarmSchema>;
