import {
  addMonths,
  addWeeks,
  addYears,
  isAfter,
  parseISO,
  startOfDay,
} from "date-fns";
import type { RecurrenceFrequency } from "@/types/database";

const MAX_OCCURRENCES = 48;

function addByFrequency(d: Date, frequency: RecurrenceFrequency): Date {
  switch (frequency) {
    case "weekly":
      return addWeeks(d, 1);
    case "biweekly":
      return addWeeks(d, 2);
    case "monthly":
      return addMonths(d, 1);
    case "quarterly":
      return addMonths(d, 3);
    case "yearly":
      return addYears(d, 1);
    default: {
      const _exhaustive: never = frequency;
      return _exhaustive;
    }
  }
}

/**
 * Gera datas de competência para recorrência até data final ou limite de ocorrências.
 * Sem data final: 12 ocorrências por padrão.
 */
export function generateRecurrenceDates(
  startIso: string,
  frequency: RecurrenceFrequency,
  endIso: string | null,
): string[] {
  const start = startOfDay(parseISO(startIso));
  const end = endIso ? startOfDay(parseISO(endIso)) : null;
  const dates: string[] = [];
  let current = start;

  for (let n = 0; n < MAX_OCCURRENCES; n++) {
    if (end && isAfter(current, end)) {
      break;
    }
    dates.push(current.toISOString().slice(0, 10));
    const next = addByFrequency(current, frequency);
    if (!end && n >= 11) {
      break;
    }
    current = next;
    if (end && isAfter(current, end)) {
      break;
    }
  }

  return dates;
}

/**
 * Parcelas mensais a partir da primeira data.
 */
export function generateInstallmentDates(
  firstIso: string,
  count: number,
): string[] {
  const first = startOfDay(parseISO(firstIso));
  const out: string[] = [];
  let current = first;
  for (let i = 0; i < count; i++) {
    out.push(current.toISOString().slice(0, 10));
    if (i < count - 1) {
      current = addMonths(current, 1);
    }
  }
  return out;
}

export function isDateInRange(
  iso: string,
  rangeStart: string | null,
  rangeEnd: string | null,
): boolean {
  const d = parseISO(iso);
  if (rangeStart && d < parseISO(rangeStart)) {
    return false;
  }
  if (rangeEnd && d > parseISO(rangeEnd)) {
    return false;
  }
  return true;
}
