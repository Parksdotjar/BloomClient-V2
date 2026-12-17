import assert from "node:assert/strict";
import { solarTime, solarEvents } from "../src/services/solar.ts";

const day = Date.UTC(2026, 5, 21);
const minute = 60000;
const ny = solarTime("Sunrise,40.7128,-74.006", day);
const evening = solarTime("Sunset,40.7128,-74.006", day);
assert.ok(Math.abs(ny - Date.UTC(2026, 5, 21, 9, 25)) < 5 * minute);
assert.ok(Math.abs(evening - Date.UTC(2026, 5, 22, 0, 31)) < 5 * minute);
assert.ok(solarEvents("Sunset,40.7128,-74.006", evening).includes(evening));
const east = solarTime("Sunrise,-33.87,151.2", day);
assert.ok(east < day);
assert.ok(solarEvents("Sunrise,-33.87,151.2", east).includes(east));
assert.deepEqual(solarEvents("Sunrise,80,1", day), []);
assert.deepEqual(solarEvents("Sunset,,", day), []);
assert.deepEqual(solarEvents("Sunset,0,-181", day), []);
console.log("Solar timing, cross-date events, polar day and invalid coordinates passed.");
