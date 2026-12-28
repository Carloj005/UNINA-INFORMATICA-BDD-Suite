mod ai_bridge;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            ai_bridge::read_app_store,
            ai_bridge::write_app_store,
            ai_bridge::save_temp_image,
            ai_bridge::detect_ai_providers,
            ai_bridge::fetch_provider_models,
            ai_bridge::run_ai_prompt,
            ai_bridge::check_github_latest_release,
        ])
        .run(tauri::generate_context!())
        .expect("error while running UNINA BDD Esame 30L Suite");
}
