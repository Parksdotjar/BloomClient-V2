import {defineExtension, simulate} from "@delight/sdk";

const extension = defineExtension({
  api: 1,
  id: "example.focus",
  name: "Focus",
  version: "1.0.0",
  rules: [
    {event: "session.after", minutes: 30, text: "Time for a break after {minutes} minutes."},
    {event: "session.end", text: "This session lasted {minutes} min."},
  ]
});

console.error(simulate(extension));
console.log(JSON.stringify(extension, null, 2));
