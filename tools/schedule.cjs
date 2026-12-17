const fs = require("fs");
const path = require("path");

const SCHEDULE_FILE = "schedule.json";
const AVAILABILITIES = ["EveryDay", "Weekdays", "Dates"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const FIELDS = ["availability", "activeFrom", "activeTo", "dailyDepartureTimes", "weekdayDepartures", "overrides"];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const isDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};
const isTimeList = (times) => Array.isArray(times) && times.every((time) => TIME_PATTERN.test(time)) && new Set(times).size === times.length;
const withSeconds = (time) => (time ? `${time}:00` : null);

const readSchedule = (productDir) => {
  const file = path.join(productDir, SCHEDULE_FILE);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
};

const scheduleProblems = (schedule) => {
  const { availability, activeFrom, activeTo, dailyDepartureTimes = [], weekdayDepartures = [], overrides = [] } = schedule;
  const problems = [];
  const report = (problem) => problems.push(`${SCHEDULE_FILE}: ${problem}`);

  for (const field of Object.keys(schedule)) if (!FIELDS.includes(field)) report(`unknown field "${field}"`);
  if (!AVAILABILITIES.includes(availability)) report(`availability must be ${AVAILABILITIES.join(", ")}`);
  for (const date of [activeFrom, activeTo]) if (date && !isDate(date)) report(`"${date}" is not a date (YYYY-MM-DD)`);
  if (activeFrom && activeTo && activeFrom > activeTo) report("activeTo is before activeFrom");
  if (availability === "Dates" && (activeFrom || activeTo)) report("Dates has no active period");

  if (!isTimeList(dailyDepartureTimes)) report("dailyDepartureTimes must be different HH:mm times");
  else if (dailyDepartureTimes.length && availability !== "EveryDay") report("dailyDepartureTimes belong to EveryDay only");

  if (!Array.isArray(weekdayDepartures)) report("weekdayDepartures must be a list");
  else {
    if (weekdayDepartures.length && availability !== "Weekdays") report("weekdayDepartures belong to Weekdays only");
    if (!weekdayDepartures.length && availability === "Weekdays") report("Weekdays needs at least one entry in weekdayDepartures");
    for (const { day, departureTime } of weekdayDepartures) {
      if (!DAYS.includes(day)) report(`unknown day "${day}"`);
      if (!TIME_PATTERN.test(departureTime)) report(`${day}: departureTime must be HH:mm`);
    }
    if (new Set(weekdayDepartures.map((d) => `${d.day} ${d.departureTime}`)).size !== weekdayDepartures.length) report("a weekday departure is listed twice");
  }

  if (!Array.isArray(overrides)) report("overrides must be a list");
  else {
    for (const { from, to, departureTimes } of overrides) {
      if (!isDate(from) || !isDate(to) || from > to) report(`override ${from} - ${to} needs valid dates in order (YYYY-MM-DD)`);
      if (!isTimeList(departureTimes)) report(`override ${from} - ${to}: departureTimes must be different HH:mm times (empty = does not run)`);
    }
    const byStart = [...overrides].sort((a, b) => (a.from < b.from ? -1 : 1));
    byStart.slice(1).forEach((next, index) => {
      if (next.from <= byStart[index].to) report(`overrides starting ${byStart[index].from} and ${next.from} cover the same date`);
    });
    if (availability === "Dates" && !overrides.some((o) => o.departureTimes?.length)) report("Dates needs at least one override with departureTimes");
  }
  return problems;
};

const scheduleRequest = (schedule, current) => {
  const hasActivePeriod = schedule.availability !== "Dates";
  const activeDate = (field) => (hasActivePeriod ? (field in schedule ? schedule[field] : current?.[field]) ?? null : null);
  return {
    availability: schedule.availability,
    activeFrom: activeDate("activeFrom"),
    activeTo: activeDate("activeTo"),
    dailyDepartureTimes: (schedule.dailyDepartureTimes ?? []).map(withSeconds),
    weekdayDepartures: (schedule.weekdayDepartures ?? []).map(({ day, departureTime }) => ({ day, departureTime: withSeconds(departureTime) })),
    overrides: schedule.overrides
      ? schedule.overrides.map(({ from, to, departureTimes }) => ({ from, to, departureTimes: departureTimes.map(withSeconds) }))
      : current?.overrides ?? [],
  };
};

const scheduleSummary = ({ availability, dailyDepartureTimes = [], weekdayDepartures = [], overrides }) => {
  const departures = {
    EveryDay: dailyDepartureTimes.join(", ") || "no fixed start",
    Weekdays: weekdayDepartures.map(({ day, departureTime }) => `${day} ${departureTime}`).join(", "),
    Dates: "only the override dates",
  }[availability];
  return `${availability}, ${departures}${overrides ? `, ${overrides.length} overrides` : ""}`;
};

module.exports = { readSchedule, scheduleProblems, scheduleRequest, scheduleSummary };
