//! Pack presentation and read-only release browsing. Never creates an approval ticket.
use super::*;

#[derive(Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(crate) struct Branding {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    icon: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    banner: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    description: Option<String>,
}

impl Branding {
    pub(super) fn validate_icon(icon: &str) -> R<()> {
        Self { icon: Some(icon.to_owned()), ..Self::default() }.validate()
    }

    pub(super) fn empty(&self) -> bool {
        self.icon.is_none() && self.banner.is_none() && self.description.is_none()
    }
    pub(super) fn validate(&self) -> R<()> {
        if self.description.as_ref().is_some_and(|s| {
            s.chars().count() > 320 || s.chars().any(|c| c.is_control() && c != '\n')
        }) {
            return Err("Use a description of 320 characters or fewer.".into());
        }
        for (url, limit, w, h) in [
            (&self.icon, 70 * 1024, 256, 256),
            (&self.banner, 230 * 1024, 1440, 540),
        ] {
            let Some(url) = url else { continue };
            let error = "Invalid pack artwork. Choose a smaller image.";
            let data = url
                .strip_prefix("data:image/webp;base64,")
                .filter(|s| s.len() <= limit * 4 / 3 + 4)
                .ok_or(error)?;
            let bytes = STANDARD.decode(data).map_err(|_| error)?;
            if bytes.len() > limit {
                return Err(error.into());
            }
            let reader = image::ImageReader::with_format(
                std::io::Cursor::new(&bytes),
                image::ImageFormat::WebP,
            );
            let (x, y) = reader.into_dimensions().map_err(|_| error)?;
            if x == 0 || y == 0 || x > w || y > h {
                return Err(error.into());
            }
            image::load_from_memory_with_format(&bytes, image::ImageFormat::WebP)
                .map_err(|_| error)?;
        }
        Ok(())
    }
}

pub(super) fn linked<'a>(l: &'a Library, id: &str, creator: bool) -> R<(&'a str, u64, u64)> {
    let (repo, rid, uid) = if creator {
        let item = l.publishers.get(id).ok_or("Pack unavailable.")?;
        (&item.repo, item.repo_id, item.account)
    } else {
        let item = l.following.get(id).ok_or("Pack unavailable.")?;
        (&item.repo, item.repo_id, item.owner_id)
    };
    repository(&format!("https://github.com/{repo}"))?;
    Ok((repo, rid, uid))
}

fn stable(row: &Value) -> Option<semver::Version> {
    if row["draft"] != false || row["prerelease"] != false {
        return None;
    }
    version(row["tag_name"].as_str()?.strip_prefix('v')?).ok()
}

fn releases(c: &Client, repo: &str, page: u32, per_page: u32) -> R<Vec<Value>> {
    if page == 0 || page > 1000 {
        return Err("Invalid release page.".into());
    }
    let data = send(
        c.get(format!("{API}/repos/{repo}/releases"))
            .query(&[("per_page", per_page), ("page", page)]),
    )?;
    match data {
        Value::Array(items) => Ok(items),
        _ => Err("Invalid release history.".into()),
    }
}

pub(super) fn history(c: &Client, repo: &str, page: u32) -> R<Value> {
    let rows = releases(c, repo, page, 12)?;
    let list: Vec<_> = rows
        .iter()
        .filter_map(|r| {
            let v = stable(r)?;
            let notes: String = r["body"]
                .as_str()
                .unwrap_or_default()
                .chars()
                .take(2000)
                .collect();
            Some(json!({"version":v.to_string(),"notes":notes,"date":r["published_at"]}))
        })
        .collect();
    Ok(json!({"releases":list,"more":rows.len()==12}))
}

fn best_patch(rows: &[Value], major: u64) -> Option<&Value> {
    rows.iter()
        .filter_map(|r| stable(r).filter(|v| v.major == major).map(|v| (v, r)))
        .max_by(|a, b| a.0.cmp(&b.0))
        .map(|(_, r)| r)
}

pub(super) fn candidate(c: &Client, prior: &Source, major: bool) -> R<Value> {
    let repo = &prior.repo;
    repository(&format!("https://github.com/{repo}"))?;
    let current = version(&prior.pack.version)?;
    if !major {
        let release = send(c.get(format!("{API}/repos/{repo}/releases/latest")))?;
        stable(&release).ok_or("The latest release needs a stable Delight version.")?;
        return Ok(release);
    }
    // Delight releases are monotonically versioned. Don't miss 1.x after a 2.x release.
    for page in 1..=4 {
        let rows = releases(c, repo, page, 50)?;
        if let Some(row) = best_patch(&rows, current.major) {
            return Ok(row.clone());
        }
        if rows.len() < 50 {
            break;
        }
    }
    Err("No recent releases on this major version. Review the release history.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn channel_filters_before_comparing_versions() {
        let mut rows: Vec<_> = [
            "v2.0.0",
            "v1.9.0",
            "v1.10.0",
            "v1.11.0-rc.1",
            "v1.12.0",
            "v1.13.0",
            "other",
        ]
        .into_iter()
        .map(|tag| json!({"tag_name":tag,"draft":false,"prerelease":false}))
        .collect();
        rows[4]["draft"] = json!(true);
        rows[5]["prerelease"] = json!(true);
        assert_eq!(best_patch(&rows, 1).unwrap()["tag_name"], "v1.10.0");
        assert!(best_patch(&rows, 3).is_none());
    }
    #[test]
    fn validate_local_and_imported_branding() {
        let mut brand = Branding::default();
        assert!(brand.empty());
        for value in [
            "https://example.com/i",
            "data:image/webp;base64,YQ==",
            "data:image/svg+xml;base64,aW1n",
        ] {
            brand.icon = Some(value.into());
            assert!(brand.validate().is_err());
        }
        let mut webp = std::io::Cursor::new(Vec::new());
        image::DynamicImage::new_rgb8(32, 32)
            .write_to(&mut webp, image::ImageFormat::WebP)
            .unwrap();
        brand.icon = Some(format!(
            "data:image/webp;base64,{}",
            STANDARD.encode(webp.into_inner())
        ));
        brand.validate().unwrap();
        brand.description = Some("x".repeat(321));
        assert!(brand.validate().is_err());
    }
}
