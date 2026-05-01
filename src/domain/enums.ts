import { z } from "zod";

export const FrequencySchema = z.enum(["daily", "weekly", "monthly", "yearly"]);
export const WeekdaySchema = z.enum([
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
]);

// EKEventStatus
export const EventStatusSchema = z.enum(["none", "confirmed", "tentative", "canceled"]);

// EKEventAvailability
export const EventAvailabilitySchema = z.enum([
  "notSupported",
  "busy",
  "free",
  "tentative",
  "unavailable",
]);

// EKParticipantStatus
export const AttendeeStatusSchema = z.enum([
  "unknown",
  "pending",
  "accepted",
  "declined",
  "tentative",
  "delegated",
  "completed",
  "inProcess",
]);

// EKParticipantRole
export const AttendeeRoleSchema = z.enum([
  "unknown",
  "required",
  "optional",
  "chair",
  "nonParticipant",
]);

export type Frequency = z.infer<typeof FrequencySchema>;
export type Weekday = z.infer<typeof WeekdaySchema>;
export type EventStatus = z.infer<typeof EventStatusSchema>;
export type EventAvailability = z.infer<typeof EventAvailabilitySchema>;
export type AttendeeStatus = z.infer<typeof AttendeeStatusSchema>;
export type AttendeeRole = z.infer<typeof AttendeeRoleSchema>;
