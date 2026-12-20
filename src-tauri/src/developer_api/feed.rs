//! Session data only. Do not pass paths, request bodies, credentials or raw errors here.
use super::*;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeSet, VecDeque};
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Clone, Copy, Debug, Eq, PartialEq, Ord, PartialOrd, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) enum Event {
    GameStarted,
    GameClosed,
    GameCrashed,
    LaunchFailed,
    ContentInstalled,
}

pub(super) fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

#[derive(Default)]
pub(super) struct Feed {
    pub(super) granted: BTreeSet<Event>,
    queue: VecDeque<Value>,
    cursor: u64,
}
impl Feed {
    pub(super) fn configure(&mut self, events: BTreeSet<Event>) {
        if self.granted != events {
            self.queue.clear();
            self.granted = events;
        }
    }
    pub(super) fn push(&mut self, event: Event) {
        if !self.granted.contains(&event) {
            return;
        }
        self.cursor += 1;
        if self.queue.len() >= 64 {
            self.queue.pop_front();
        }
        self.queue
            .push_back(json!({"id":self.cursor,"event":event,"time":now()}));
    }
    pub(super) fn read(&self, after: u64) -> Result<Value, i32> {
        if self.granted.is_empty() {
            return Err(403);
        }
        if after > self.cursor {
            return Err(400);
        }
        let events = self
            .queue
            .iter()
            .filter(|item| item["id"].as_u64().unwrap_or_default() > after)
            .collect::<Vec<_>>();
        Ok(
            json!({"cursor":self.cursor,"events":events,"gap":self.cursor-after>events.len() as u64}),
        )
    }
}

pub(crate) fn publish(event: Event) {
    let Ok(active) = ACTIVE.lock() else { return };
    let Some(server) = active.as_ref() else {
        return;
    };
    let Ok(mut state) = server.state.lock() else {
        return;
    };
    if !state.refresh() {
        return;
    }
    for app in &mut state.clients {
        app.grants.feed.push(event);
    }
}

#[derive(Default)]
pub(super) struct History {
    pub(super) entries: VecDeque<Value>,
}
impl History {
    pub(super) fn record(&mut self, who: &str, what: &str, result: &str) {
        let at = now();
        if let Some(last) = self.entries.front_mut() {
            if last["app"] == who
                && last["event"] == what
                && last["result"] == result
                && at.saturating_sub(last["time"].as_u64().unwrap_or_default()) < 10000
            {
                last["count"] = json!(last["count"].as_u64().unwrap_or_default() + 1);
                last["time"] = json!(at);
                return;
            }
        }
        if self.entries.len() >= 100 {
            self.entries.pop_back();
        }
        self.entries
            .push_front(json!({"app":who,"event":what,"result":result,"time":at,"count":1}));
    }
}
pub(super) fn endpoint(path: &str) -> &'static str {
    match path {
        "/v1/access" => "Check permissions",
        "/v1/status" => "Read status",
        "/v1/instances" => "Read instances",
        "/v1/events" => "Read events",
        "/v1/result" => "Check result",
        "/v1/actions/launch" => "Launch Minecraft",
        "/v1/actions/install" => "Install mod",
        "/v1/actions/backup" => "Back up world",
        "/v1/actions/run" => "Run routine",
        _ => "Unknown request",
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn subscriptions_only_receive_future_allowed_events() {
        let mut feed = Feed::default();
        feed.push(Event::GameStarted);
        assert_eq!(feed.read(0), Err(403));
        feed.configure([Event::GameClosed].into());
        feed.push(Event::GameStarted);
        assert_eq!(feed.read(0).unwrap()["cursor"], 0);
        for _ in 0..66 {
            feed.push(Event::GameClosed)
        }
        let batch = feed.read(0).unwrap();
        assert_eq!(batch["events"].as_array().unwrap().len(), 64);
        assert_eq!(batch["gap"], true);
        assert_eq!(feed.read(65).unwrap()["events"][0]["event"], "gameClosed");
        assert!(feed.read(66).unwrap()["events"]
            .as_array()
            .unwrap()
            .is_empty());
        assert_eq!(feed.read(67), Err(400));
        feed.configure([Event::GameCrashed].into());
        assert!(feed.read(0).unwrap()["events"]
            .as_array()
            .unwrap()
            .is_empty());
        feed.configure(BTreeSet::new());
        assert_eq!(feed.read(66), Err(403));
    }
    #[test]
    fn activity_is_bounded_and_coalesces_repeated_reads() {
        let mut log = History::default();
        for i in 0..110 {
            log.record("Test", &i.to_string(), "OK")
        }
        log.record("Test", "109", "OK");
        assert_eq!(log.entries.len(), 100);
        assert_eq!(log.entries[0]["count"], 2);
    }
}
