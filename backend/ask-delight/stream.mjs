import { readProviderJson } from "../provider-response.mjs";

// Only expose the first schema field (answer). Hold incomplete escapes and surrogate pairs.
function answerPrefix(json) {
  const start = /^\s*\{\s*"answer"\s*:\s*"/.exec(json);
  if (!start) return "";
  const token = /^(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*/.exec(json.slice(start[0].length))[0];
  return JSON.parse('"' + token + '"').replace(/[\ud800-\udbff]$/, "");
}

export async function readGeneration(response, structured, emit) {
  const limit = 4 * 1024 * 1024;
  if (!emit || !response.headers.get("content-type")?.startsWith("text/event-stream")) {
    return readProviderJson(response, limit);
  }
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0, buffer = "", text = "", sent = 0;
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > limit) throw Error("provider_response_too_large");
    buffer += decoder.decode(chunk, { stream: true });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop();
    for (const event of events) {
      const data = event.split(/\r?\n/).filter(line => line.startsWith("data:")).map(line => line.slice(5)).join("\n");
      if (!data || data.trim() === "[DONE]") continue;
      const frame = JSON.parse(data);
      if (frame.type === "response.completed" || frame.type === "response.incomplete") return frame.response;
      if (frame.type !== "response.output_text.delta" || typeof frame.delta !== "string") continue;
      text += frame.delta;
      if (text.length > 16384) throw Error("provider_response_too_large");
      const visible = structured ? answerPrefix(text) : text;
      if (visible.length > sent && visible.length <= 2200) {
        emit(visible.slice(sent));
        sent = visible.length;
      }
    }
  }
  throw Error("incomplete_stream");
}
