use serde::{Deserialize, Serialize};
use std::time::Duration;

const PAGE_SIZE: u32 = 6;

#[derive(Deserialize)]
struct SearchResponse {
    result: SearchResult,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct SearchResult {
    page: u32,
    num_found: u32,
    results: Vec<Article>,
}

#[derive(Deserialize, Serialize)]
struct Article {
    title: String,
    url: String,
    #[serde(default)]
    description: String,
    #[serde(default)]
    image: String,
    time: i64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NewsPage {
    page: u32,
    has_next: bool,
    results: Vec<Article>,
}

#[tauri::command]
pub async fn get_minecraft_news(page: u32) -> Result<NewsPage, String> {
    if page == 0 {
        return Err("Invalid news page.".into());
    }
    let feed: SearchResponse = super::bloom_http_client()?
        .get("https://net-secondary.web.minecraft-services.net/api/v1.0/en-us/search")
        .query(&[
            ("category", "News"),
            ("sortType", "Recent"),
            ("newsOnly", "true"),
            ("pageSize", &PAGE_SIZE.to_string()),
            ("page", &page.to_string()),
        ])
        .timeout(Duration::from_secs(12))
        .send()
        .await
        .and_then(|response| response.error_for_status())
        .map_err(|_| "Minecraft news could not be reached.")?
        .json()
        .await
        .map_err(|_| "Minecraft returned an unreadable news feed.")?;
    Ok(NewsPage {
        page: feed.result.page,
        has_next: page.saturating_mul(PAGE_SIZE) < feed.result.num_found,
        results: feed.result.results,
    })
}
