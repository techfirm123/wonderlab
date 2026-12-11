mod ai;
mod database;
mod experience_runtime;

use tauri::Manager;

// Existing starter command retained for bridge validation.
#[tauri::command]
fn greet(name: &str) -> String {
    format!(
        "Hello, {}! You've been greeted from the Rust backend!",
        name
    )
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_data_directory = app.path().app_data_dir()?;

            let database_path = app_data_directory.join("wonderlab.sqlite3");

            let database_state = tauri::async_runtime::block_on(
                database::connection::initialize_database(&database_path),
            )
            .map_err(std::io::Error::other)?;

            app.manage(database_state);

            let ai_provider_state =
                ai::commands::AiProviderState::new().map_err(std::io::Error::other)?;

            app.manage(ai_provider_state);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            database::connection::get_database_health,
            experience_runtime::registry::list_registered_experiences,
            experience_runtime::runtime::start_demo_run,
            experience_runtime::runtime::get_demo_run,
            experience_runtime::runtime::get_latest_demo_run,
            experience_runtime::runtime::resume_demo_run,
            experience_runtime::runtime::submit_demo_answer,
            experience_runtime::runtime::abandon_demo_run,
            experience_runtime::runtime::list_demo_run_events,
            ai::commands::get_local_ai_provider_health,
            ai::commands::list_local_ai_models,
            ai::commands::inspect_local_ai_model,
            ai::commands::get_ai_preferences,
            ai::commands::set_preferred_ai_model,
            ai::commands::clear_preferred_ai_model
        ])
        .run(tauri::generate_context!())
        .expect("error while running WonderLab application");
}
