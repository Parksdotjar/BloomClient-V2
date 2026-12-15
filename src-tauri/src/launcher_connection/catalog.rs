//! Read-only catalog projection. Never return file URLs, descriptions, local names or paths.
use crate::{catalog_json, ModrinthVersion};
use futures_util::{stream, StreamExt};
use serde::{Deserialize, Serialize};
use std::time::Duration;

#[derive(Deserialize)]
struct Hits {
    hits: Vec<Hit>,
}
#[derive(Deserialize)]
struct Hit {
    project_id: String,
    title: String,
    client_side: String,
}
#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub(crate) struct Match {
    project_id: String,
    title: String,
    version_id: String,
    version: String,
    required_dependencies: usize,
}
fn id(s: &str) -> bool {
    (1..=32).contains(&s.len()) && s.bytes().all(|b| b.is_ascii_alphanumeric())
}
fn label(s: &str) -> bool {
    !s.trim().is_empty() && s.len() <= 100 && !s.chars().any(char::is_control)
}
fn matching(hit: Hit, versions: &[ModrinthVersion], game: &str, loader: &str) -> Option<Match> {
    let version = versions.iter().find(|v| {
        v.project_id.as_deref() == Some(&hit.project_id)
            && v.version_type == "release"
            && id(&v.id)
            && label(&v.version_number)
            && v.game_versions.iter().any(|g| g == game)
            && v.loaders.iter().any(|l| l == loader)
            && v.files.iter().any(|f| f.filename.ends_with(".jar"))
    })?;
    Some(Match {
        project_id: hit.project_id,
        title: hit.title,
        version_id: version.id.clone(),
        version: version.version_number.clone(),
        required_dependencies: version
            .dependencies
            .iter()
            .filter(|d| d.dependency_type == "required")
            .count(),
    })
}
async fn get<T: serde::de::DeserializeOwned>(request: reqwest::RequestBuilder) -> Result<T, ()> {
    let response = request.send().await.map_err(|_| ())?;
    if !response.status().is_success() {
        return Err(());
    }
    catalog_json(response).await.map_err(|_| ())
}
pub(super) async fn search(query: &str, game: &str, loader: &str) -> Result<Vec<Match>, ()> {
    let loader = loader.to_ascii_lowercase();
    if !matches!(loader.as_str(), "fabric" | "forge" | "neoforge" | "quilt")
        || game.is_empty()
        || game.len() > 30
        || !game
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b".-".contains(&b))
        || query.trim().is_empty()
        || query.len() > 60
        || !query
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b" ._+-".contains(&b))
    {
        return Err(());
    }
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(4))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent(concat!(
            "DelightProductions/DelightClient/",
            env!("CARGO_PKG_VERSION"),
            " (delightproductions.org)"
        ))
        .build()
        .map_err(|_| ())?;
    let facets = serde_json::json!([
        ["project_type:mod"],
        [format!("categories:{loader}")],
        [format!("versions:{game}")]
    ])
    .to_string();
    let response: Hits = get(client.get("https://api.modrinth.com/v2/search").query(&[
        ("query", query),
        ("limit", "5"),
        ("facets", &facets),
    ]))
    .await?;
    let games = serde_json::json!([game]).to_string();
    let loaders = serde_json::json!([loader]).to_string();
    let requests = response
        .hits
        .into_iter()
        .take(5)
        .filter(|h| id(&h.project_id) && label(&h.title) && h.client_side != "unsupported")
        .map(|hit| {
            let request = client
                .get(format!(
                    "https://api.modrinth.com/v2/project/{}/version",
                    hit.project_id
                ))
                .query(&[
                    ("loaders", loaders.as_str()),
                    ("game_versions", games.as_str()),
                    ("include_changelog", "false"),
                ]);
            let loader = &loader;
            async move {
                let versions: Vec<ModrinthVersion> = get(request).await?;
                Ok::<_, ()>(matching(hit, &versions, game, loader))
            }
        });
    let checked = stream::iter(requests).buffered(5).collect::<Vec<_>>().await;
    if !checked.is_empty() && checked.iter().all(Result::is_err) {
        return Err(());
    }
    Ok(checked.into_iter().flatten().flatten().collect())
}

#[cfg(test)]
mod tests {
    #[test]
    fn release_must_match_project_game_and_loader_together() {
        let hit = || super::Hit {
            project_id: "AANobbMI".into(),
            title: "Sodium".into(),
            client_side: "required".into(),
        };
        let version =
            |project: &str, game: &str, loader: &str, channel: &str| -> crate::ModrinthVersion {
                serde_json::from_value(serde_json::json!({
                  "id":"Ab1234","project_id":project,"version_type":channel,"version_number":"1.0",
                  "game_versions":[game],"loaders":[loader],"files":[{
                    "filename":"dummy.jar","url":"unused","size":123,"primary":true,"hashes":{}
                  }]
                }))
                .unwrap()
            };
        let mut versions = vec![
            version("other", "1.21.1", "fabric", "release"),
            version("AANobbMI", "1.21.1", "forge", "release"),
            version("AANobbMI", "1.20.1", "fabric", "release"),
            version("AANobbMI", "1.21.1", "fabric", "beta"),
        ];
        assert!(super::matching(hit(), &versions, "1.21.1", "fabric").is_none());
        versions.push(version("AANobbMI", "1.21.1", "fabric", "release"));
        let item = super::matching(hit(), &versions, "1.21.1", "fabric").unwrap();
        assert!(!serde_json::to_string(&item).unwrap().contains("dummy.jar"));
    }
    #[tokio::test]
    #[ignore = "Live public catalog smoke test, no account or private data"]
    async fn known_fabric_release() {
        let items = super::search("Sodium", "1.21.1", "Fabric").await.unwrap();
        assert!(items.iter().any(|m| m.project_id == "AANobbMI"));
    }
}
