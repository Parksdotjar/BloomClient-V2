//! A temporary, private WebView2 controller. No Tauri protocol, command bridge or host objects.
use tauri::{Emitter, WebviewWindow};
use url::Url;

fn valid(url: &Url) -> bool {
    if url.scheme() != "https"
        || !url.username().is_empty()
        || url.password().is_some()
        || url.port().is_some()
        || url.as_str().len() > 2048
    {
        return false;
    }
    let parts: Vec<_> = url.path().trim_matches('/').split('/').collect();
    let slug = |s: &str| {
        !s.is_empty()
            && s.len() <= 180
            && s.bytes()
                .all(|c| c.is_ascii_alphanumeric() || b"-_.".contains(&c))
    };
    match url.host_str() {
        Some("modrinth.com") => match parts.as_slice() {
            ["mod" | "modpack" | "shader" | "resourcepack", name, ..] => slug(name),
            ["mods" | "resourcepacks" | "shaders"]
            | ["discover", "mods" | "resourcepacks" | "shaders"] => {
                url.query_pairs().any(|(k, v)| k == "q" && !v.is_empty())
            }
            _ => false,
        },
        Some("www.minecraft.net" | "minecraft.net") => match parts.as_slice() {
            ["article", name] | [_, "article", name] => slug(name),
            _ => false,
        },
        Some("github.com") => match parts.as_slice() {
            [owner, repo, tail @ ..] => {
                slug(owner)
                    && slug(repo)
                    && !matches!(
                        owner.to_ascii_lowercase().as_str(),
                        "login"
                            | "logout"
                            | "settings"
                            | "signup"
                            | "sessions"
                            | "account"
                            | "orgs"
                            | "apps"
                            | "marketplace"
                            | "user"
                            | "auth"
                            | "oauth"
                            | "organizations"
                            | "password_reset"
                    )
                    && matches!(
                        tail.first(),
                        None | Some(
                            &"tree"
                                | &"blob"
                                | &"releases"
                                | &"issues"
                                | &"wiki"
                                | &"tags"
                                | &"commits"
                                | &"readme"
                                | &"discussions"
                        )
                    )
            }
            _ => false,
        },
        _ => false,
    }
}

fn allowed(start: &Url, url: &Url) -> bool {
    if !valid(url) {
        return false;
    }
    if start.host_str() == Some("modrinth.com") && url.host_str() == start.host_str() {
        // Only search previews (which have no Add action) may enter a search result.
        let path = start.path().trim_matches('/');
        let category = path.strip_prefix("discover/").unwrap_or(path);
        let project = match category {
            "mods" => Some("mod"),
            "resourcepacks" => Some("resourcepack"),
            "shaders" => Some("shader"),
            _ => None,
        };
        if let Some(kind) = project {
            let target = url.path().trim_matches('/');
            return target.strip_prefix("discover/").unwrap_or(target) == category
                || target.split('/').next() == Some(kind);
        }
    }
    if start
        .host_str()
        .is_some_and(|h| h.ends_with("minecraft.net"))
    {
        return url.host_str().is_some_and(|h| h.ends_with("minecraft.net"))
            && start
                .path()
                .split('/')
                .filter(|s| !s.is_empty())
                .next_back()
                == url.path().split('/').filter(|s| !s.is_empty()).next_back();
    }
    start.host_str() == url.host_str()
        && start.path().trim_matches('/').split('/').take(2).eq(url
            .path()
            .trim_matches('/')
            .split('/')
            .take(2))
}

#[derive(Clone, Copy, serde::Deserialize)]
pub(crate) struct Bounds {
    x: i32,
    y: i32,
    width: i32,
    height: i32,
}

#[tauri::command]
pub(crate) async fn project_peek(
    window: WebviewWindow,
    id: String,
    action: String,
    address: Option<String>,
    bounds: Option<Bounds>,
) -> Result<(), String> {
    if window.label() != "main" || uuid::Uuid::parse_str(&id).is_err() {
        return Err("Invalid preview.".into());
    }
    let url = if action == "open" {
        Some(
            address
                .and_then(|s| Url::parse(&s).ok())
                .filter(valid)
                .ok_or("This link cannot open in Peek.")?,
        )
    } else {
        None
    };
    #[cfg(not(windows))]
    {
        let _ = (bounds, url);
        Err("Peek currently requires Windows.".into())
    }
    #[cfg(windows)]
    {
        let target = window.clone();
        window
            .with_webview(move |view| unsafe {
                if win::dispatch(view, target.clone(), &id, &action, url, bounds).is_err() {
                    win::close(&id);
                    let _ = target.emit("peek-status", (&id, "failed"));
                }
            })
            .map_err(|_| "Could not reach the preview.".into())
    }
}

#[cfg(windows)]
mod win {
    use super::*;
    use peek_win::{
        core::{w, Interface, Result as WResult},
        Win32::{
            Foundation::{HWND, RECT},
            Graphics::Gdi::*,
            UI::WindowsAndMessaging::*,
        },
    };
    use std::cell::RefCell;
    use webview2_com::{Microsoft::Web::WebView2::Win32::*, *};

    struct Peek {
        id: String,
        host: HWND,
        controller: Option<ICoreWebView2Controller>,
        bounds: Bounds,
    }
    impl Drop for Peek {
        fn drop(&mut self) {
            unsafe {
                if let Some(c) = self.controller.take() {
                    let _ = c.Close();
                }
                let _ = DestroyWindow(self.host);
            }
        }
    }
    // WebView2 COM objects stay on the owning UI thread.
    thread_local! {static ACTIVE:RefCell<Option<Peek>>=const{RefCell::new(None)};}
    pub(super) fn close(id: &str) {
        let old = ACTIVE.with_borrow_mut(|slot| {
            if slot.as_ref().is_some_and(|p| p.id == id) {
                slot.take()
            } else {
                None
            }
        });
        drop(old);
    }
    unsafe fn resize(p: &mut Peek, b: Bounds) -> WResult<()> {
        if !(1..=16384).contains(&b.width)
            || !(1..=16384).contains(&b.height)
            || !(0..=16384).contains(&b.x)
            || !(0..=16384).contains(&b.y)
        {
            return Err(peek_win::core::Error::from_win32());
        }
        SetWindowPos(
            p.host,
            Some(HWND_TOP),
            b.x,
            b.y,
            b.width,
            b.height,
            SWP_NOACTIVATE,
        )?;
        let clip = CreateRoundRectRgn(0, 0, b.width + 1, b.height + 1, 14, 14);
        if !clip.is_invalid() && SetWindowRgn(p.host, Some(clip), true) == 0 {
            let _ = DeleteObject(clip.into());
        }
        if let Some(c) = &p.controller {
            c.SetBounds(RECT {
                left: 0,
                top: 0,
                right: b.width,
                bottom: b.height,
            })?;
        }
        p.bounds = b;
        Ok(())
    }
    pub(super) unsafe fn dispatch(
        view: tauri::webview::PlatformWebview,
        window: WebviewWindow,
        id: &str,
        action: &str,
        url: Option<Url>,
        bounds: Option<Bounds>,
    ) -> WResult<()> {
        if action == "close" {
            close(id);
            return Ok(());
        }
        if action != "open" {
            return ACTIVE.with_borrow_mut(|slot| {
                let Some(p) = slot.as_mut().filter(|p| p.id == id) else {
                    return Ok(());
                };
                if let Some(b) = bounds {
                    if b.width == p.bounds.width && b.height == p.bounds.height {
                        if b.x != p.bounds.x || b.y != p.bounds.y {
                            SetWindowPos(
                                p.host,
                                None,
                                b.x,
                                b.y,
                                0,
                                0,
                                SWP_NOACTIVATE | SWP_NOSIZE | SWP_NOZORDER,
                            )?;
                            p.bounds = b;
                            if let Some(c) = &p.controller {
                                c.NotifyParentWindowPositionChanged()?;
                            }
                        }
                    } else {
                        resize(p, b)?;
                    }
                }
                if action == "show" {
                    if let Some(c) = &p.controller {
                        c.SetIsVisible(true)?;
                        let _ = ShowWindow(p.host, SW_SHOWNOACTIVATE);
                    }
                }
                if action == "back" {
                    if let Some(c) = &p.controller {
                        c.CoreWebView2()?.GoBack()?
                    }
                }
                Ok(())
            });
        }
        let (Some(start), Some(b)) = (url, bounds) else {
            return Err(peek_win::core::Error::from_win32());
        };
        drop(ACTIVE.replace(None));
        let env = view.environment().cast::<ICoreWebView2Environment10>()?;
        let opts = env.CreateCoreWebView2ControllerOptions()?;
        opts.SetProfileName(w!("DelightPeek"))?;
        opts.SetIsInPrivateModeEnabled(true)?;
        let mut parent = HWND::default();
        view.controller().ParentWindow(&mut parent)?;
        let host = CreateWindowExW(
            WINDOW_EX_STYLE::default(),
            w!("STATIC"),
            w!(""),
            WS_CHILD | WS_CLIPCHILDREN | WS_CLIPSIBLINGS,
            0,
            0,
            1,
            1,
            Some(parent),
            None,
            None,
            None,
        )?;
        let mut peek = Peek {
            id: id.into(),
            host,
            controller: None,
            bounds: b,
        };
        resize(&mut peek, b)?;
        ACTIVE.replace(Some(peek));
        let key = id.to_owned();
        let cb =
            CreateCoreWebView2ControllerCompletedHandler::create(Box::new(move |status, c| {
                if !ACTIVE.with_borrow(|s| s.as_ref().is_some_and(|p| p.id == key)) {
                    if let Some(c) = c {
                        let _ = c.Close();
                    }
                    return Ok(());
                }
                let result = status.and_then(|_| {
                    let c = c.ok_or_else(peek_win::core::Error::from_win32)?;
                    ACTIVE.with_borrow_mut(|slot| {
                        let p = slot.as_mut().unwrap();
                        p.controller = Some(c.clone());
                        resize(p, p.bounds)
                    })?;
                    setup(&c, &start, window.clone(), key.clone())
                });
                if result.is_err() {
                    close(&key);
                    let _ = window.emit("peek-status", (&key, "failed"));
                }
                Ok(())
            }));
        env.CreateCoreWebView2ControllerWithOptions(host, &opts, &cb)
    }
    unsafe fn setup(
        controller: &ICoreWebView2Controller,
        start: &Url,
        window: WebviewWindow,
        id: String,
    ) -> WResult<()> {
        controller.SetIsVisible(false)?;
        controller
            .cast::<ICoreWebView2Controller4>()?
            .SetAllowExternalDrop(false)?;
        let core = controller.CoreWebView2()?;
        let settings = core.Settings()?.cast::<ICoreWebView2Settings6>()?;
        // Modrinth serves the complete project and search results in HTML.
        // Skip hydration, which rewrites ID URLs and delays DOMContentLoaded.
        if start.host_str() == Some("modrinth.com") {
            settings.SetIsScriptEnabled(false)?;
        }
        settings.SetAreHostObjectsAllowed(false)?;
        settings.SetIsWebMessageEnabled(false)?;
        settings.SetAreDefaultScriptDialogsEnabled(false)?;
        settings.SetIsStatusBarEnabled(false)?;
        settings.SetAreDevToolsEnabled(false)?;
        settings.SetAreDefaultContextMenusEnabled(false)?;
        settings.SetAreBrowserAcceleratorKeysEnabled(false)?;
        settings.SetIsPasswordAutosaveEnabled(false)?;
        settings.SetIsGeneralAutofillEnabled(false)?;
        settings.SetIsBuiltInErrorPageEnabled(false)?;
        settings.SetIsZoomControlEnabled(false)?;
        settings.SetIsSwipeNavigationEnabled(false)?;
        core.cast::<ICoreWebView2_8>()?.SetIsMuted(true)?;
        let mut token = 0;
        core.add_NewWindowRequested(
            &NewWindowRequestedEventHandler::create(Box::new(|_, args| {
                if let Some(a) = args {
                    a.SetHandled(true)?;
                }
                Ok(())
            })),
            &mut token,
        )?;
        core.add_PermissionRequested(
            &PermissionRequestedEventHandler::create(Box::new(|_, args| {
                if let Some(a) = args {
                    a.SetState(COREWEBVIEW2_PERMISSION_STATE_DENY)?;
                }
                Ok(())
            })),
            &mut token,
        )?;
        core.cast::<ICoreWebView2_4>()?.add_DownloadStarting(
            &DownloadStartingEventHandler::create(Box::new(|_, args| {
                if let Some(a) = args {
                    a.SetCancel(true)?;
                    a.SetHandled(true)?;
                }
                Ok(())
            })),
            &mut token,
        )?;
        core.cast::<ICoreWebView2_10>()?
            .add_BasicAuthenticationRequested(
                &BasicAuthenticationRequestedEventHandler::create(Box::new(|_, args| {
                    if let Some(a) = args {
                        a.SetCancel(true)?;
                    }
                    Ok(())
                })),
                &mut token,
            )?;
        core.cast::<ICoreWebView2_18>()?
            .add_LaunchingExternalUriScheme(
                &LaunchingExternalUriSchemeEventHandler::create(Box::new(|_, args| {
                    if let Some(a) = args {
                        a.SetCancel(true)?;
                    }
                    Ok(())
                })),
                &mut token,
            )?;
        let initial = start.clone();
        let notify = move |state: &str| {
            let _ = window.emit("peek-status", (&id, state));
        };
        // A cancelled out-of-scope link must not replace an already readable page.
        let displayed = std::rc::Rc::new(std::cell::Cell::new(false));
        let loaded = displayed.clone();
        let navigation = notify.clone();
        core.add_NavigationStarting(
            &NavigationStartingEventHandler::create(Box::new(move |_, args| {
                if let Some(a) = args {
                    let mut uri = peek_win::core::PWSTR::null();
                    a.SetCancel(true)?;
                    a.Uri(&mut uri)?;
                    if Url::parse(&take_pwstr(uri)).is_ok_and(|u| allowed(&initial, &u)) {
                        a.SetCancel(false)?;
                    } else if !loaded.get() {
                        navigation("blocked")
                    }
                }
                Ok(())
            })),
            &mut token,
        )?;
        let initial = start.clone();
        let change = notify.clone();
        core.add_SourceChanged(
            &SourceChangedEventHandler::create(Box::new(move |sender, _| {
                if let Some(core) = sender {
                    let mut src = peek_win::core::PWSTR::null();
                    core.Source(&mut src)?;
                    let s = take_pwstr(src);
                    if s != "about:blank" && !Url::parse(&s).is_ok_and(|u| allowed(&initial, &u)) {
                        change("blocked")
                    }
                }
                Ok(())
            })),
            &mut token,
        )?;
        // Display the document as soon as the DOM is ready. Images and other
        // late assets should never keep an already readable article hidden.
        let parsed = notify.clone();
        let readable = displayed.clone();
        core.cast::<ICoreWebView2_2>()?.add_DOMContentLoaded(
            &DOMContentLoadedEventHandler::create(Box::new(move |_, _| {
                readable.set(true);
                parsed("ready");
                Ok(())
            })),
            &mut token,
        )?;
        let done = notify.clone();
        core.add_NavigationCompleted(
            &NavigationCompletedEventHandler::create(Box::new(move |_, args| {
                let mut ok = peek_win::core::BOOL::default();
                if let Some(a) = args {
                    a.IsSuccess(&mut ok)?;
                }
                if !displayed.get() {
                    displayed.set(ok.as_bool());
                    done(if ok.as_bool() { "ready" } else { "failed" });
                }
                Ok(())
            })),
            &mut token,
        )?;
        let history = notify.clone();
        core.add_HistoryChanged(
            &HistoryChangedEventHandler::create(Box::new(move |sender, _| {
                if let Some(core) = sender {
                    let mut yes = peek_win::core::BOOL::default();
                    core.CanGoBack(&mut yes)?;
                    history(if yes.as_bool() { "back" } else { "root" });
                }
                Ok(())
            })),
            &mut token,
        )?;
        let failed = notify.clone();
        core.add_ProcessFailed(
            &ProcessFailedEventHandler::create(Box::new(move |_, _| {
                failed("failed");
                Ok(())
            })),
            &mut token,
        )?;
        controller.add_AcceleratorKeyPressed(
            &AcceleratorKeyPressedEventHandler::create(Box::new(move |_, args| {
                if let Some(a) = args {
                    let mut key = 0;
                    a.VirtualKey(&mut key)?;
                    if key == 27 {
                        a.SetHandled(true)?;
                        notify("close");
                    }
                }
                Ok(())
            })),
            &mut token,
        )?;
        let address = CoTaskMemPWSTR::from(start.as_str());
        core.Navigate(*address.as_ref().as_pcwstr())
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn preview_stays_on_requested_content() {
        let parse = |s: &str| Url::parse(s).unwrap();
        for s in [
            "https://modrinth.com/mod/iris",
            "https://modrinth.com/resourcepack/v",
            "https://modrinth.com/shader/x",
            "https://modrinth.com/modpack/a",
            "https://modrinth.com/mods?q=foo",
            "https://github.com/owner/project",
            "https://www.minecraft.net/en-us/article/hello",
        ] {
            assert!(valid(&parse(s)), "{s}");
        }
        for (category, kind) in [
            ("mods", "mod"),
            ("shaders", "shader"),
            ("resourcepacks", "resourcepack"),
        ] {
            let search = parse(&format!("https://modrinth.com/{category}?q=test"));
            let discover = parse(&format!("https://modrinth.com/discover/{category}?q=test"));
            let project = parse(&format!("https://modrinth.com/{kind}/test"));
            assert!(allowed(&search, &discover));
            assert!(allowed(&discover, &project));
            assert!(!allowed(&project, &discover));
            assert!(!allowed(
                &project,
                &parse(&format!("https://modrinth.com/{kind}/other"))
            ));
            assert!(!allowed(
                &search,
                &parse("https://modrinth.com/auth/sign-in")
            ));
            assert!(!allowed(&search, &parse("https://github.com/org/project")));
        }
        let repo = parse("https://github.com/me/pack");
        assert!(allowed(
            &repo,
            &parse("https://github.com/me/pack/releases/tag/1")
        ));
        for s in [
            "http://github.com/me/pack",
            "https://user@github.com/me/pack",
            "https://github.com:444/me/pack",
            "https://github.com/me/b",
            "https://github.com/me/pack/settings",
            "https://github.com/login/device",
            "https://github.com.evil.org/me/pack",
            "file:///me/pack",
            "https://modrinth.com/mod/a",
        ] {
            assert!(!allowed(&repo, &parse(s)), "{s}");
        }
    }
}
