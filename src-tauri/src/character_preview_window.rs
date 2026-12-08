//! Windows can minimize a background window without changing WebView2 visibility, focus,
//! or client size. Notify the affected document from the OS's process-scoped lifecycle events.
use std::cell::RefCell;
use tauri::{AppHandle, Manager};
use tokio::sync::mpsc;
use windows::Win32::{
    Foundation::HWND,
    UI::{
        Accessibility::{SetWinEventHook, UnhookWinEvent, HWINEVENTHOOK},
        WindowsAndMessaging::{
            GetAncestor, EVENT_SYSTEM_MINIMIZEEND, EVENT_SYSTEM_MINIMIZESTART, GA_ROOT,
            WINEVENT_OUTOFCONTEXT,
        },
    },
};

struct WindowEvents {
    hook: HWINEVENTHOOK,
    updates: mpsc::UnboundedSender<usize>,
}

impl Drop for WindowEvents {
    fn drop(&mut self) {
        unsafe {
            let _ = UnhookWinEvent(self.hook);
        }
    }
}

// Out-of-context notifications and unregistration belong to the registering message thread.
thread_local! { static EVENTS: RefCell<Option<WindowEvents>> = const { RefCell::new(None) }; }

unsafe extern "system" fn changed(
    _hook: HWINEVENTHOOK,
    _event: u32,
    hwnd: HWND,
    object: i32,
    child: i32,
    _thread: u32,
    _time: u32,
) {
    if hwnd.0.is_null() || object != 0 || child != 0 {
        return;
    }
    let _ = EVENTS.try_with(|slot| {
        if let Ok(state) = slot.try_borrow() {
            if let Some(subscription) = state.as_ref() {
                let _ = subscription.updates.send(hwnd.0 as usize);
            }
        }
    });
}

pub fn listen(app: &AppHandle) {
    let hook = unsafe {
        SetWinEventHook(
            EVENT_SYSTEM_MINIMIZESTART,
            EVENT_SYSTEM_MINIMIZEEND,
            None,
            Some(changed),
            std::process::id(),
            0,
            WINEVENT_OUTOFCONTEXT,
        )
    };
    if hook.is_invalid() {
        return;
    }
    let (updates, mut pending) = mpsc::unbounded_channel();
    EVENTS.with(|slot| *slot.borrow_mut() = Some(WindowEvents { hook, updates }));
    let app = app.clone();
    // Keep WebView IPC outside the Windows callback. This receiver sleeps between events.
    tauri::async_runtime::spawn(async move {
        while let Some(target) = pending.recv().await {
            for (label, view) in app.webview_windows() {
                if label != "main" && !label.starts_with("partner-studio-") {
                    continue;
                }
                let Ok(handle) = view.hwnd() else {
                    continue;
                };
                let root = unsafe { GetAncestor(HWND(handle.0), GA_ROOT) };
                if root.0 as usize == target {
                    let _ = view
                        .eval("window.dispatchEvent(new Event('delight-host-visibility-change'))");
                    break;
                }
            }
        }
    });
}
