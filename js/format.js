export function formatValue(value, format) {
  if (format !== "timeMs")
    return value.toLocaleString("en");

  const minutes = Math.floor(value / 60000);
  const seconds = Math.floor(value / 1000) % 60;
  const milliseconds = value % 1000;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
}

export function formatAge(date, style) {
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ];
  const formatter = new Intl.RelativeTimeFormat("en", { style });
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);

  for (const [unit, unitSeconds] of units) {
    if (seconds >= unitSeconds)
      return formatter.format(-Math.floor(seconds / unitSeconds), unit);
  }

  return "just now";
}
