// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    AppHandle, CustomMenuItem, Manager, SystemTray, SystemTrayEvent, SystemTrayMenu,
    SystemTrayMenuItem, WindowEvent,
};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};
use std::sync::Mutex;

// State management
struct AppState {
    is_muted: Mutex<bool>,
    is_deafened: Mutex<bool>,
}

// Commands callable from frontend
#[tauri::command]
fn show_notification(app: AppHandle, title: String, body: String) -> Result<(), String> {
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn toggle_mute(state: tauri::State<AppState>) -> Result<bool, String> {
    let mut is_muted = state.is_muted.lock().unwrap();
    *is_muted = !*is_muted;
    Ok(*is_muted)
}

#[tauri::command]
fn toggle_deafen(state: tauri::State<AppState>) -> Result<bool, String> {
    let mut is_deafened = state.is_deafened.lock().unwrap();
    *is_deafened = !*is_deafened;
    Ok(*is_deafened)
}

#[tauri::command]
fn get_audio_state(state: tauri::State<AppState>) -> Result<(bool, bool), String> {
    let is_muted = *state.is_muted.lock().unwrap();
    let is_deafened = *state.is_deafened.lock().unwrap();
    Ok((is_muted, is_deafened))
}

#[tauri::command]
fn minimize_to_tray(window: tauri::Window) -> Result<(), String> {
    window.hide().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn show_main_window(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        window.show().map_err(|e| e.to_string())?;
        window.set_focus().map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn create_system_tray() -> SystemTray {
    let show = CustomMenuItem::new("show".to_string(), "Show NEXUS");
    let hide = CustomMenuItem::new("hide".to_string(), "Hide to Tray");
    let mute = CustomMenuItem::new("mute".to_string(), "Toggle Mute");
    let deafen = CustomMenuItem::new("deafen".to_string(), "Toggle Deafen");
    let quit = CustomMenuItem::new("quit".to_string(), "Quit");

    let tray_menu = SystemTrayMenu::new()
        .add_item(show)
        .add_item(hide)
        .add_native_item(SystemTrayMenuItem::Separator)
        .add_item(mute)
        .add_item(deafen)
        .add_native_item(SystemTrayMenuItem::Separator)
        .add_item(quit);

    SystemTray::new().with_menu(tray_menu)
}

fn handle_system_tray_event(app: &AppHandle, event: SystemTrayEvent) {
    match event {
        SystemTrayEvent::LeftClick { .. } => {
            if let Some(window) = app.get_webview_window("main") {
                if window.is_visible().unwrap_or(false) {
                    let _ = window.hide();
                } else {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
        }
        SystemTrayEvent::MenuItemClick { id, .. } => {
            match id.as_str() {
                "show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                "hide" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.hide();
                    }
                }
                "mute" => {
                    if let Some(state) = app.try_state::<AppState>() {
                        let mut is_muted = state.is_muted.lock().unwrap();
                        *is_muted = !*is_muted;

                        // Emit event to frontend
                        let _ = app.emit("audio-state-changed", (*is_muted, false));
                    }
                }
                "deafen" => {
                    if let Some(state) = app.try_state::<AppState>() {
                        let mut is_deafened = state.is_deafened.lock().unwrap();
                        *is_deafened = !*is_deafened;

                        // Emit event to frontend
                        let _ = app.emit("audio-state-changed", (false, *is_deafened));
                    }
                }
                "quit" => {
                    std::process::exit(0);
                }
                _ => {}
            }
        }
        _ => {}
    }
}

fn setup_global_shortcuts(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    // Push-to-Talk: Ctrl+Shift+T
    let ptt_shortcut = "CommandOrControl+Shift+T".parse::<Shortcut>()?;
    app.global_shortcut().on_shortcut(ptt_shortcut, {
        let app = app.clone();
        move |_app, _shortcut, _event| {
            let _ = app.emit("global-shortcut", "push-to-talk");
        }
    })?;

    // Toggle Mute: Ctrl+Shift+M
    let mute_shortcut = "CommandOrControl+Shift+M".parse::<Shortcut>()?;
    app.global_shortcut().on_shortcut(mute_shortcut, {
        let app = app.clone();
        move |_app, _shortcut, _event| {
            if let Some(state) = app.try_state::<AppState>() {
                let mut is_muted = state.is_muted.lock().unwrap();
                *is_muted = !*is_muted;
                let _ = app.emit("audio-state-changed", (*is_muted, false));
            }
        }
    })?;

    // Toggle Deafen: Ctrl+Shift+D
    let deafen_shortcut = "CommandOrControl+Shift+D".parse::<Shortcut>()?;
    app.global_shortcut().on_shortcut(deafen_shortcut, {
        let app = app.clone();
        move |_app, _shortcut, _event| {
            if let Some(state) = app.try_state::<AppState>() {
                let mut is_deafened = state.is_deafened.lock().unwrap();
                *is_deafened = !*is_deafened;
                let _ = app.emit("audio-state-changed", (false, *is_deafened));
            }
        }
    })?;

    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_os::init())
        .manage(AppState {
            is_muted: Mutex::new(false),
            is_deafened: Mutex::new(false),
        })
        .system_tray(create_system_tray())
        .on_system_tray_event(handle_system_tray_event)
        .invoke_handler(tauri::generate_handler![
            show_notification,
            toggle_mute,
            toggle_deafen,
            get_audio_state,
            minimize_to_tray,
            show_main_window,
        ])
        .setup(|app| {
            // Setup global shortcuts
            if let Err(e) = setup_global_shortcuts(&app.handle()) {
                eprintln!("Failed to setup global shortcuts: {}", e);
            }

            // Handle window close event (minimize to tray instead of closing)
            if let Some(window) = app.get_webview_window("main") {
                window.on_window_event(move |event| {
                    if let WindowEvent::CloseRequested { api, .. } = event {
                        // Prevent default close behavior
                        api.prevent_close();
                        // Hide window instead
                        let _ = window.hide();
                    }
                });
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
