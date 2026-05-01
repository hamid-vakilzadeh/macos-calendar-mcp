import { describe, expect, it } from "vitest";
import {
  AlarmSchema,
  CreateEventRequestSchema,
  EventIdentifierSchema,
  RecurrenceRuleSchema,
  UpdateEventRequestSchema,
} from "../../src/domain/index.js";

describe("EventIdentifier", () => {
  it("parses a non-empty string", () => {
    const id = EventIdentifierSchema.parse("abc-123");
    expect(typeof id).toBe("string");
  });

  it("rejects empty strings", () => {
    expect(() => EventIdentifierSchema.parse("")).toThrow();
  });
});

describe("Alarm", () => {
  it("accepts a timed alarm", () => {
    const a = AlarmSchema.parse({ kind: "timed", minutesBefore: 15 });
    expect(a.kind).toBe("timed");
  });

  it("accepts an all-day alarm with default hour", () => {
    const a = AlarmSchema.parse({ kind: "allDay", daysBefore: 1 });
    expect(a.kind === "allDay" && a.hourOfDay).toBe(9);
  });

  it("accepts an absolute alarm", () => {
    const a = AlarmSchema.parse({ kind: "absolute", date: "2026-12-31T08:00:00Z" });
    expect(a.kind).toBe("absolute");
  });

  it("rejects mixing all-day fields with timed kind", () => {
    expect(() => AlarmSchema.parse({ kind: "timed", daysBefore: 1 })).toThrow();
  });
});

describe("RecurrenceRule", () => {
  it("defaults end condition to 'never'", () => {
    const r = RecurrenceRuleSchema.parse({ frequency: "weekly" });
    expect(r.end.kind).toBe("never");
  });

  it("accepts 'last Friday of every month' via daysOfWeek + setPositions", () => {
    const r = RecurrenceRuleSchema.parse({
      frequency: "monthly",
      daysOfWeek: [{ day: "friday", ordinal: 0 }],
      setPositions: [-1],
    });
    expect(r.setPositions).toEqual([-1]);
  });

  it("accepts the 15th and last day of every month", () => {
    const r = RecurrenceRuleSchema.parse({
      frequency: "monthly",
      daysOfMonth: [15, -1],
    });
    expect(r.daysOfMonth).toEqual([15, -1]);
  });

  it("rejects 0 in daysOfMonth", () => {
    expect(() => RecurrenceRuleSchema.parse({ frequency: "monthly", daysOfMonth: [0] })).toThrow();
  });

  it("rejects 0 in setPositions", () => {
    expect(() => RecurrenceRuleSchema.parse({ frequency: "monthly", setPositions: [0] })).toThrow();
  });

  it("makes end-after and end-until mutually exclusive at the type level", () => {
    const after = RecurrenceRuleSchema.parse({
      frequency: "daily",
      end: { kind: "after", count: 5 },
    });
    const until = RecurrenceRuleSchema.parse({
      frequency: "daily",
      end: { kind: "until", date: "2026-12-31T00:00:00Z" },
    });
    expect(after.end.kind).toBe("after");
    expect(until.end.kind).toBe("until");
  });
});

describe("RecurrenceRule frequency × field validity", () => {
  it("rejects daysOfMonth on a weekly recurrence", () => {
    expect(() =>
      RecurrenceRuleSchema.parse({
        frequency: "weekly",
        daysOfMonth: [15],
      }),
    ).toThrow();
  });

  it("rejects daysOfMonth on a yearly recurrence", () => {
    expect(() =>
      RecurrenceRuleSchema.parse({
        frequency: "yearly",
        daysOfMonth: [15],
      }),
    ).toThrow();
  });

  it("rejects monthsOfYear on a monthly recurrence", () => {
    expect(() =>
      RecurrenceRuleSchema.parse({
        frequency: "monthly",
        monthsOfYear: [1],
      }),
    ).toThrow();
  });

  it("rejects daysOfWeek on a daily recurrence", () => {
    expect(() =>
      RecurrenceRuleSchema.parse({
        frequency: "daily",
        daysOfWeek: [{ day: "monday", ordinal: 0 }],
      }),
    ).toThrow();
  });

  it("rejects setPositions without any BY* field", () => {
    expect(() =>
      RecurrenceRuleSchema.parse({
        frequency: "monthly",
        setPositions: [-1],
      }),
    ).toThrow();
  });

  it("accepts setPositions with daysOfWeek", () => {
    const r = RecurrenceRuleSchema.parse({
      frequency: "monthly",
      daysOfWeek: [{ day: "friday", ordinal: 0 }],
      setPositions: [-1],
    });
    expect(r.setPositions).toEqual([-1]);
  });

  it("rejects non-zero ordinal on weekly daysOfWeek", () => {
    expect(() =>
      RecurrenceRuleSchema.parse({
        frequency: "weekly",
        daysOfWeek: [{ day: "monday", ordinal: 2 }],
      }),
    ).toThrow();
  });

  it("accepts non-zero ordinal on monthly daysOfWeek", () => {
    const r = RecurrenceRuleSchema.parse({
      frequency: "monthly",
      daysOfWeek: [{ day: "friday", ordinal: -1 }],
    });
    expect(r.daysOfWeek?.[0]?.ordinal).toBe(-1);
  });
});

describe("CreateEventRequest", () => {
  const base = {
    title: "Lunch",
    startTime: "2026-05-01T12:00:00Z",
    endTime: "2026-05-01T13:00:00Z",
    calendarId: "cal-1",
  };

  it("accepts a minimal valid event", () => {
    const r = CreateEventRequestSchema.parse(base);
    expect(r.allDay).toBe(false);
    expect(r.alarms).toEqual([]);
  });

  it("rejects end before start", () => {
    expect(() =>
      CreateEventRequestSchema.parse({
        ...base,
        endTime: "2026-05-01T11:00:00Z",
      }),
    ).toThrow();
  });
});

describe("UpdateEventRequest", () => {
  it("defaults every field to 'unchanged'", () => {
    const u = UpdateEventRequestSchema.parse({});
    expect(u.title.kind).toBe("unchanged");
    expect(u.location.kind).toBe("unchanged");
  });

  it("expresses clearing a clearable field", () => {
    const u = UpdateEventRequestSchema.parse({
      location: { kind: "clear" },
    });
    expect(u.location.kind).toBe("clear");
  });

  it("rejects clearing a non-clearable field", () => {
    expect(() =>
      UpdateEventRequestSchema.parse({
        title: { kind: "clear" },
      }),
    ).toThrow();
  });

  it("expresses setting a value", () => {
    const u = UpdateEventRequestSchema.parse({
      title: { kind: "set", value: "Renamed" },
    });
    if (u.title.kind === "set") {
      expect(u.title.value).toBe("Renamed");
    } else {
      throw new Error("expected 'set'");
    }
  });
});
