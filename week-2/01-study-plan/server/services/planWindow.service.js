// Deterministic date rules for AI plans. Gemini never decides these.
export const MAX_PLAN_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function utcMidnight(value) {
  const date = new Date(value);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

// Calendar days from today to the deadline, counting both ends (UTC).
export function inclusiveDays(deadline, now = new Date()) {
  return Math.round((utcMidnight(deadline) - utcMidnight(now)) / DAY_MS) + 1;
}

// Returns { days, availableHours } or { error } when the goal cannot get an AI plan.
export function planWindow(goal, now = new Date()) {
  const days = inclusiveDays(goal.deadline, now);
  if (days < 1) return { error: "Study goal deadline has already passed" };
  if (days > MAX_PLAN_DAYS) return { error: `AI plans support at most ${MAX_PLAN_DAYS} days including today` };
  // Round to two decimals so 3 x 1.5 shows as 4.5, not 4.499999.
  const availableHours = Math.round(days * goal.hoursPerDay * 100) / 100;
  return { days, availableHours };
}
