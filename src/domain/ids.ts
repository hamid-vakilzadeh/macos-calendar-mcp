import { z } from "zod";

const eventIdBrand: unique symbol = Symbol("EventIdentifier");
const calendarIdBrand: unique symbol = Symbol("CalendarIdentifier");

export const EventIdentifierSchema = z.string().min(1).brand<typeof eventIdBrand>();

export const CalendarIdentifierSchema = z.string().min(1).brand<typeof calendarIdBrand>();

export type EventIdentifier = z.infer<typeof EventIdentifierSchema>;
export type CalendarIdentifier = z.infer<typeof CalendarIdentifierSchema>;
