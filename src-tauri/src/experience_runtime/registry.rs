use serde::Serialize;

pub const PATTERN_OBSERVATORY_ID: &str = "pattern-observatory";

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RegisteredExperience {
    pub id: String,
    pub version: String,
    pub title: String,
    pub description: String,
    pub stage: String,
    pub execution_mode: String,
    pub availability: String,
}

pub fn registered_experiences() -> Vec<RegisteredExperience> {
    vec![RegisteredExperience {
        id: PATTERN_OBSERVATORY_ID.to_string(),
        version: "1.0.0".to_string(),
        title: "Pattern Observatory".to_string(),
        description: "An interactive exploration of mathematical patterns.".to_string(),
        stage: "guided".to_string(),
        execution_mode: "deterministicDemo".to_string(),
        availability: "available".to_string(),
    }]
}

pub fn is_registered_experience(id: &str) -> bool {
    registered_experiences()
        .iter()
        .any(|experience| experience.id == id)
}

#[tauri::command]
pub fn list_registered_experiences() -> Vec<RegisteredExperience> {
    registered_experiences()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pattern_observatory_is_registered() {
        assert!(is_registered_experience(PATTERN_OBSERVATORY_ID));
    }

    #[test]
    fn unknown_experience_is_not_registered() {
        assert!(!is_registered_experience("unknown-experience"));
    }

    #[test]
    fn registry_contains_expected_execution_metadata() {
        let experiences = registered_experiences();

        assert_eq!(experiences.len(), 1);

        let experience = &experiences[0];

        assert_eq!(experience.id, PATTERN_OBSERVATORY_ID);
        assert_eq!(experience.stage, "guided");
        assert_eq!(experience.execution_mode, "deterministicDemo");
        assert_eq!(experience.availability, "available");
    }
}
