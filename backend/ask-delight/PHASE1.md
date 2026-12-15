# Alula conversation protocol

The usage response advertises `conversationV2`. Older launchers can still request JSON. If the capability is absent, the new launcher sends the original two exchanges and uses JSON too.

The new client sends up to six complete pairs from the selected thread, each side clipped to 650 UTF-8 bytes. An optional 1,100-byte extract retains the original request and up to five of the most recent older requests. It is rebuilt locally for each turn. No separate memory store is created. Attachments remain explicit. Failed and unfinished turns are excluded.

The native bridge requests application/x-ndjson through the existing authenticated route. Only provisional answer text travels through the per-request channel. The launcher treats it as plain text and batches updates every 40 ms. A final frame carries the settled, validated JSON result or error. Disconnects cannot save a partial answer. Legacy JSON, draft packs and direct lookup replies can still arrive all at once.

The server offers five tools, prioritizes likely matches and runs at most two independent reference checks or one pack draft. A single follow-up may synthesize excerpts. Checked release results keep their original identifiers and links. The model remains pinned to the existing price configuration. The server selects low or medium effort and reserves up to 350 or 900 output tokens across both calls. Live input reservations start at 8,000 tokens with an extra 6,000 for extended history and a separate inventory allowance. Daily and monthly caps remain unchanged. Longer turns may consume more credit.

Run node --test backend/ask-delight/api.test.mjs, the connected-toolbars browser fixture and the alula_stream Rust test. Before production rollout, check live provider effort support, billing, reverse proxy buffering, latency to first visible text and completion through an authenticated native client. No deployment is part of this local change.
