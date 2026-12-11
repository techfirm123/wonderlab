mod experience_runtime;

// Existing starter command retained for bridge validation.
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(experience_runtime::ExperienceRuntimeState::default())
        .invoke_handler(tauri::generate_handler![
            greet,
            experience_runtime::registry::list_registered_experiences,
            experience_runtime::runtime::start_demo_run,
            experience_runtime::runtime::get_demo_run,
            experience_runtime::runtime::submit_demo_answer
        ])
        .run(tauri::generate_context!())
        .expect("error while running WonderLab application");
}
