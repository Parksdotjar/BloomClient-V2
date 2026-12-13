use serde_json::Value;
use url::Url;

fn handle(value: &str) -> bool {
    let ascii = |b: u8| b.is_ascii_lowercase() || b.is_ascii_digit();
    (3..=32).contains(&value.len()) && ascii(value.as_bytes()[0])
        && ascii(value.as_bytes()[value.len() - 1])
        && value.bytes().all(|b| ascii(b) || matches!(b, b'_' | b'-'))
}

fn uuid(value: &str) -> bool {
    value.len() == 36 && value.bytes().enumerate().all(|(i,b)| {
        if matches!(i, 8 | 13 | 18 | 23) { b == b'-' } else { b.is_ascii_hexdigit() }
    })
}

pub(crate) fn is_partner_uri(url: &Url) -> bool {
    let Some(path) = url.as_str().strip_prefix("delight://partner/") else { return false; };
    match path.split_once('?') {
        Some((name, query)) => handle(name) && query.strip_prefix("item=").or_else(|| query.strip_prefix("collection=")).is_some_and(uuid),
        None => handle(path),
    }
}

#[tauri::command]
pub(crate) async fn published_partners(lookup: String, value: Option<String>, query: Option<String>, cursor: Option<String>) -> Result<Value, String> {
    let id = value.as_deref().unwrap_or_default();
    let path = match lookup.as_str() {
        "drops" => "/v1/partners?drops=1".to_owned(),
        "directory" => "/v1/partners".to_owned(),
        "handle" if handle(id) => format!("/v1/partners/{id}"),
        "id" if uuid(id) || (id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit())) => format!("/v1/partners/by-id/{id}"),
        _ => return Err("This partner link is invalid.".into()),
    };
    let mut request = crate::bloom_backend_request(reqwest::Method::GET, &path, 12)?;
    if lookup == "directory" {
        if let Some(q) = query.filter(|q| !q.is_empty()) {
            if q.chars().count() > 100 { return Err("Search with 100 characters or fewer.".into()); }
            request = request.query(&[("q", q)]);
        }
        if let Some(c) = cursor {
            if c.len() > 256 { return Err("The directory page is invalid.".into()); }
            request = request.query(&[("cursor", c)]);
        }
    }
    let response = request.send().await.map_err(|_| "Couldn’t reach the partner catalog. Try again.")?;
    match response.status().as_u16() {
        200 => response.json().await.map_err(|_| "The partner catalog returned an incomplete page.".into()),
        404 => Err("This partner page is unavailable.".into()),
        _ => Err("The partner catalog is unavailable. Try again.".into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn partner_links_scope_the_destination() {
        let id = "dceda04c-f88a-46ee-8adc-fcc1b39b44ae";
        for raw in [String::from("delight://partner/studio-9"), format!("delight://partner/studio-9?item={id}"), format!("delight://partner/studio-9?collection={id}")] {
            assert!(is_partner_uri(&Url::parse(&raw).unwrap()));
        }
        for raw in ["delight://partner/x", "delight://partner/abc/else", "delight://user@partner/abc",
            "delight://partner/abc?collection=bad", "delight://partner/abc?collection=",
            "delight://partner/abc?item=", "delight://partner/abc?do=equip", "delight://partner/abc#x",
            "delight://partner/abc?item=https://other.test", "delight://partner/%2Fabc"] {
            assert!(!is_partner_uri(&Url::parse(raw).unwrap()));
        }
    }
}
