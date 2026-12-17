// Approximate apparent sunrise and sunset (solar zenith 90.833°).
// Iterate the equation of time at the event itself. Use UTC throughout so
// locations near the date line and daylight saving changes need no offset.
export function solarTime(value: string, day: number) {
  const [mode, a, b] = value.split(",");
  const lat = Number(a),
    lon = Number(b);
  if (!a?.trim() || !b?.trim() || !Number.isFinite(lat + lon) || Math.abs(lat) >= 90 || Math.abs(lon) > 180)
    return NaN;
  const deg = Math.PI / 180,
    midnight = Math.floor(day / 86400000) * 86400000;
  let minute = 720 - 4 * lon;
  for (let i = 0; i < 3; i++) {
    const t = (midnight + minute * 60000 - Date.UTC(2000, 0, 1, 12)) / 86400000 / 36525;
    const mean = (280.46646 + t * (36000.76983 + 0.0003032 * t)) * deg;
    const anomaly = (357.52911 + t * (35999.05029 - 0.0001537 * t)) * deg;
    const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    const omega = (125.04 - 1934.136 * t) * deg;
    const tilt = (23.439291 - 0.013004 * t + 0.00256 * Math.cos(omega)) * deg;
    const apparent =
      mean +
      deg *
        ((1.914602 - 0.004817 * t) * Math.sin(anomaly) +
          0.019993 * Math.sin(2 * anomaly) +
          0.000289 * Math.sin(3 * anomaly) -
          0.00569 -
          0.00478 * Math.sin(omega));
    const dec = Math.asin(Math.sin(tilt) * Math.sin(apparent)),
      y = Math.tan(tilt / 2) ** 2;
    const eq =
      (4 / deg) *
      (y * Math.sin(2 * mean) -
        2 * e * Math.sin(anomaly) +
        4 * e * y * Math.sin(anomaly) * Math.cos(2 * mean) -
        0.5 * y * y * Math.sin(4 * mean) -
        1.25 * e * e * Math.sin(2 * anomaly));
    const angle =
      Math.acos(
        Math.cos(90.833 * deg) / (Math.cos(lat * deg) * Math.cos(dec)) - Math.tan(lat * deg) * Math.tan(dec),
      ) / deg;
    minute = 720 - 4 * lon - eq + (mode === "Sunrise" ? -4 : 4) * angle;
  }
  return midnight + Math.round(minute) * 60000;
}
export function solarEvents(value: string, now: number) {
  return [-1, 0, 1, 2].map((offset) => solarTime(value, now + offset * 86400000)).filter(Number.isFinite);
}
