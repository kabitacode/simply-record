use tauri::Manager;

// Custom Tauri command open file in system default player
#[tauri::command]
fn open_file(path: String) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&path)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&path)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(&path)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

// Command: reveal file in Finder / Explorer
#[tauri::command]
fn reveal_in_finder(path: String) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .args(["-R", &path])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .args(["/select,", &path])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "linux")]
    {
        // Try Nautilus, fallback to xdg-open on directory
        let parent = std::path::Path::new(&path)
            .parent()
            .and_then(|p| p.to_str())
            .unwrap_or("/");
        std::process::Command::new("xdg-open")
            .arg(parent)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // Grant screen recording permission on macOS
            #[cfg(target_os = "macos")]
            {
                let window = app.get_webview_window("main").unwrap();
                window.with_webview(|webview| {
                    // Allow getUserMedia/getDisplayMedia in Tauri WKWebView
                    #[cfg(target_os = "macos")]
                    {
                        use objc::*;
                        let _: () = unsafe {
                            msg_send![webview.inner(), _setUsesPrivateContentWorldForRenderingPolicy:true]
                        };
                    }
                })?;
            }

            // Center on startup
            let window = app.get_webview_window("main").unwrap();
            window.center().ok();

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![open_file, reveal_in_finder])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
