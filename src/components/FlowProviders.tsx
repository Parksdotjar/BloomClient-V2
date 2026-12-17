import { useState, useEffect } from "react";
import { AutomationSelect } from "./AutomationSelect";
import { label, type Block, type Instance, type Rule } from "./automation-catalog";
export const external = (n: Block) =>
  ["weather", "weatherChanged", "serverStatus", "mcpTool", "discordStatus", "discordClear", "spotify"].includes(
    n.kind,
  );
type Tool = { port: number; tool: string; args: Record<string, unknown> };
function parse(text: string): Tool {
  try {
    return JSON.parse(text);
  } catch {
    return { port: 0, tool: "", args: {} };
  }
}
function McpFields({ n, change }: { n: Block; change: (v: string) => void }) {
  const t = parse(n.text);
  const [arg, edit] = useState(JSON.stringify(t.args ?? {}));
  useEffect(() => {
    if (t.args !== null) {
      try {
        if (JSON.stringify(JSON.parse(arg)) === JSON.stringify(t.args)) return;
      } catch {}
      edit(JSON.stringify(t.args));
    }
  }, [n.text]);
  function apply(patch: Partial<Tool>, raw = arg) {
    const next = { ...t, ...patch };
    try {
      next.args = JSON.parse(raw);
      change(JSON.stringify(next));
    } catch {
      change(JSON.stringify({ ...next, args: null }));
    }
  }
  return (
    <>
      <label>
        Local port
        <input
          type="number"
          min={1024}
          max={65535}
          value={t.port || ""}
          onChange={(e) => apply({ port: Number(e.target.value) })}
        />
      </label>
      <label>
        Tool name
        <input maxLength={100} value={t.tool} onChange={(e) => apply({ tool: e.target.value })} />
      </label>
      <label>
        Arguments · JSON object
        <textarea
          rows={3}
          maxLength={1700}
          value={arg}
          onChange={(e) => {
            edit(e.target.value);
            apply({}, e.target.value);
          }}
        />
      </label>
      <small>
        127.0.0.1:{t.port || "port"}/mcp · Streamable HTTP, 2025-06-18. Arguments are saved in plain text. Keep
        secrets out.
      </small>
    </>
  );
}
export function ProviderFields({ n, change }: { n: Block; change: (s: string) => void }) {
  if (n.kind === "mcpTool") return <McpFields key={n.text === "reset" ? "reset" : n.id} n={n} change={change} />;
  if (n.kind === "weather" || n.kind === "weatherChanged") {
    const [condition, a, b] = n.text.split(",");
    return (
      <>
        {n.kind === "weatherChanged" && (
          <AutomationSelect
            label="Weather condition"
            options={["Any change", "Clear", "Cloudy", "Fog", "Rain", "Snow", "Storm"].map((x) => [x, x])}
            value={condition}
            change={(v) => change([v, a, b].join(","))}
          />
        )}
        <div className="au-pair">
          {["Latitude", "Longitude"].map((title, i) => (
            <label key={title}>
              {title}
              <input
                maxLength={11}
                value={i ? b : a}
                onChange={(e) => {
                  const v = e.target.value.replaceAll(",", ".");
                  change([condition, i ? a : v, i ? v : b].join(","));
                }}
              />
            </label>
          ))}
        </div>
        <small>
          Open-Meteo ·{" "}
          {n.kind === "weather"
            ? "Returns conditions and °C."
            : "Checks every 15 minutes after the first reading."}{" "}
          Use negative values for south and west.
        </small>
      </>
    );
  }
  if (n.kind === "discordStatus")
    return (
      <>
        <label>
          Public activity
          <input maxLength={128} value={n.text} onChange={(e) => change(e.target.value)} />
        </label>
        <small>Visible through Discord Desktop. Use Clear Discord presence to remove it.</small>
      </>
    );
  if (n.kind === "discordClear") return <small>Clear the automation status and resume automatic Rich Presence if enabled.</small>;
  const status = n.kind === "serverStatus";
  return (
    <>
      <AutomationSelect
        label={status ? "Status field" : "Spotify action"}
        options={(status
          ? ["Summary", "Online", "Players", "Capacity"]
          : ["Current track", "Artist", "Play", "Pause", "Next", "Previous"]
        ).map((x) => [x, x])}
        value={n.text}
        change={change}
      />
      <small>
        {status
          ? "Connect Server to Play on Instance. Checks the saved Java server without joining."
          : "Uses the Spotify desktop session in Windows media controls."}
      </small>
    </>
  );
}
function details(rule: Rule, n: Block, library: Instance[]) {
  switch (n.kind) {
    case "mcpTool": {
      const t = parse(n.text);
      return (
        "Call " +
        t.tool +
        " on 127.0.0.1:" +
        t.port +
        "/mcp each time this step runs. A tool may change data. Trust only servers you control.\n" +
        JSON.stringify(t.args)
      );
    }
    case "serverStatus": {
      const i = rule.nodes.find((b) => b.id === n.instanceInput),
        v = rule.nodes.find((b) => b.id === i?.playInput);
      const server = library.find((row) => row.id === i?.text)?.destinations?.find((d) => d.key === v?.text);
      return (
        "Request " +
        n.text.toLowerCase() +
        " from " +
        (server?.target ?? "an unavailable server") +
        ". The server sees your IP address."
      );
    }
    case "spotify":
      return "Use Windows media controls for Spotify · " + n.text;
    case "discordStatus":
      return "Publish this activity through Discord Desktop\n" + n.text;
    case "discordClear":
      return "Clear this launcher’s Discord activity.";
    default:
      return (
        "Share " +
        n.text.split(",").slice(1).join(", ") +
        " with Open-Meteo " +
        (n.kind === "weatherChanged" ? "every 15 minutes while enabled." : "when this block runs.")
      );
  }
}
export function Permissions({
  rule,
  library,
  allowed,
  update,
}: {
  rule: Rule;
  library: Instance[];
  allowed: number[];
  update: (ids: number[]) => void;
}) {
  const nodes = rule.nodes.filter(external);
  if (!nodes.length) return null;
  return (
    <div className="au-permissions">
      <h3>Review access</h3>
      <p>
        Allow each step for this routine. Disable the routine to stop future calls. Results may appear in Activity,
        widgets or messages.
      </p>
      {nodes.map((n) => (
        <label key={n.id}>
          <input
            type="checkbox"
            checked={allowed.includes(n.id)}
            onChange={(e) => update(e.target.checked ? [...allowed, n.id] : allowed.filter((i) => i !== n.id))}
          />
          <span>
            <b>
              {label(n.kind)} · {n.id}
            </b>
            <small>{details(rule, n, library)}</small>
          </span>
        </label>
      ))}
    </div>
  );
}
