use super::*;
use graph::{Kind::*, Node};
use rand::Rng;
pub(super) fn solar(text: &str) -> bool {
    let parts = text.split(',').collect::<Vec<_>>();
    parts.len() == 3
        && matches!(parts[0], "Sunrise" | "Sunset")
        && parts[1].parse::<f64>().is_ok_and(|x| x.abs() < 90.)
        && parts[2].parse::<f64>().is_ok_and(|x| x.abs() <= 180.)
}
pub(super) fn branching(k: Kind) -> bool {
    matches!(k, Random | Weighted | Cycle | Toggle | Parallel | Radial)
}
pub(super) fn links(n: &Node) -> Vec<u32> {
    [n.next, n.alt, n.third, n.fourth]
        .into_iter()
        .flatten()
        .collect()
}
fn weights(n: &Node) -> Vec<u32> {
    n.text
        .split(',')
        .map(|v| v.parse::<u32>().unwrap_or(0))
        .collect()
}
pub(super) fn validate(n: &Node, r: &Routine) -> R<()> {
    if branching(n.kind) {
        if n.next.is_none()
            || n.alt.is_none()
            || n.fourth.is_some() && n.third.is_none()
            || n.kind == Toggle && n.third.is_some()
        {
            return Err("Connect at least A and B, then fill outputs in order.".into());
        }
    } else if n.third.is_some() || n.fourth.is_some() {
        return Err("Only a branch can use extra outputs.".into());
    }
    let valid = match n.kind {
        Solar => solar(&n.text),
        Delay => (1..=60).contains(&n.amount),
        Weighted => {
            let w = weights(n);
            w.len() == 4 && w.iter().all(|x| (1..=1000).contains(x))
        }
        Radial => {
            matches!(r.nodes[0].kind, Hotkey | Manual)
                && n.text.split('|').count() == 4
                && n.text
                    .split('|')
                    .all(|s| !s.trim().is_empty() && s.chars().count() <= 24)
        }
        SetVariable | GetVariable => {
            !n.text.is_empty()
                && n.text.len() <= 32
                && n.text
                    .bytes()
                    .all(|x| x.is_ascii_alphanumeric() || x == b'_')
        }
        RunRoutine => valid_id(&n.text).is_ok() && n.text != r.id && n.amount > 0,
        Sound | FolderImage => {
            valid_id(&n.text).is_ok() && (n.kind != Sound || (1..=100).contains(&n.amount))
        }
        Widget => !n.text.trim().is_empty() && (1..=4).contains(&n.amount),
        HideWidget => (1..=4).contains(&n.amount),
        _ => true,
    };
    if !valid {
        return Err(format!("Check the settings for {:?}.", n.kind));
    }
    Ok(())
}
pub(super) fn child(db: &Store, n: &Node) -> R<Routine> {
    let r = db.rule(&n.text, n.amount.into())?;
    if !r.enabled
        || r.nodes.first().map(|n| n.kind) != Some(Manual)
        || r.nodes.iter().any(|v| {
            providers::external(v.kind)
                || matches!(
                    v.kind,
                    RunRoutine | LaunchGame | Backup | Radial | Delay | ArchiveShots
                )
        })
    {
        return Err("Choose an enabled manual routine without calls, launches, file writes, menus or delays.".into());
    }
    r.validate()?;
    Ok(r)
}
pub(super) fn dependencies(db: &Store, r: &Routine) -> R<()> {
    let mut size = r.nodes.len();
    for n in r.nodes.iter().filter(|n| n.kind == RunRoutine) {
        size += child(db, n)?.nodes.len()
    }
    if size > 96
        || r.nodes
            .iter()
            .filter(|n| n.kind == Delay)
            .map(|n| n.amount)
            .sum::<u32>()
            > 60
    {
        return Err("Limit each run to 96 steps and 60 seconds of delays.".into());
    }
    Ok(())
}
pub(super) fn position(r: &Routine, n: &Node) -> String {
    format!("{}:{}", r.id, n.id)
}
pub(super) fn route(n: &Node, cursor: u32) -> usize {
    let count = links(n).len();
    match n.kind {
        Random => rand::thread_rng().gen_range(0..count),
        Weighted => {
            let w = weights(n);
            let mut ticket = rand::thread_rng().gen_range(0..w[..count].iter().sum::<u32>());
            for (i, weight) in w.iter().enumerate() {
                if ticket < *weight {
                    return i;
                }
                ticket -= weight
            }
            0
        }
        _ => cursor as usize % count,
    }
}
pub(super) fn variable(db: &mut Store, n: &Node, value: &str) -> R<String> {
    if n.kind == SetVariable {
        if db.variables.len() >= 128 && !db.variables.contains_key(&n.text) {
            return Err("Limit of 128 variables reached.".into());
        }
        db.variables
            .insert(n.text.clone(), value.chars().take(512).collect());
    }
    db.variables
        .get(&n.text)
        .cloned()
        .ok_or("Save this variable first.".into())
}
