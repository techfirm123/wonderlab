use std::{
    collections::HashMap,
    sync::Mutex,
    time::{SystemTime, UNIX_EPOCH},
};

use serde::Serialize;
use tauri::State;

use super::registry::is_registered_experience;

const EXPERIENCE_ID: &str = "pattern-observatory";
const TOTAL_STEPS: usize = 3;

#[derive(Default)]
pub struct ExperienceRuntimeState {
    store: Mutex<RuntimeStore>,
}

#[derive(Default)]
struct RuntimeStore {
    runs: HashMap<String, DemoRunRecord>,
    next_sequence: u64,
}

#[derive(Clone, Debug, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum DemoRunStatus {
    Running,
    Completed,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DemoOption {
    pub id: String,
    pub label: String,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DemoChallenge {
    pub id: String,
    pub title: String,
    pub prompt: String,
    pub sequence: Vec<String>,
    pub options: Vec<DemoOption>,
    pub hint: String,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DemoAnswerFeedback {
    pub challenge_id: String,
    pub challenge_title: String,
    pub selected_option_id: String,
    pub selected_option_label: String,
    pub correct_option_label: String,
    pub is_correct: bool,
    pub explanation: String,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DemoRunView {
    pub run_id: String,
    pub experience_id: String,
    pub status: DemoRunStatus,
    pub current_step: usize,
    pub completed_steps: usize,
    pub total_steps: usize,
    pub score: usize,
    pub current_challenge: Option<DemoChallenge>,
    pub last_feedback: Option<DemoAnswerFeedback>,
}

#[derive(Clone)]
struct ChallengeDefinition {
    challenge: DemoChallenge,
    correct_option_id: String,
    explanation: String,
}

struct DemoRunRecord {
    run_id: String,
    experience_id: String,
    status: DemoRunStatus,
    current_step_index: usize,
    score: usize,
    answers: Vec<DemoAnswerFeedback>,
}

impl DemoRunRecord {
    fn to_view(&self) -> DemoRunView {
        let current_challenge = if self.status == DemoRunStatus::Running {
            challenge_for(self.current_step_index).map(|definition| definition.challenge)
        } else {
            None
        };

        DemoRunView {
            run_id: self.run_id.clone(),
            experience_id: self.experience_id.clone(),
            status: self.status.clone(),
            current_step: if self.status == DemoRunStatus::Completed {
                TOTAL_STEPS
            } else {
                self.current_step_index + 1
            },
            completed_steps: self.answers.len(),
            total_steps: TOTAL_STEPS,
            score: self.score,
            current_challenge,
            last_feedback: self.answers.last().cloned(),
        }
    }
}

fn challenge_for(index: usize) -> Option<ChallengeDefinition> {
    let definition = match index {
        0 => ChallengeDefinition {
            challenge: DemoChallenge {
                id: "doubling-signal".to_string(),
                title: "The Doubling Signal".to_string(),
                prompt: "A sequence follows a hidden rule. What number comes next?".to_string(),
                sequence: vec![
                    "3".to_string(),
                    "6".to_string(),
                    "12".to_string(),
                    "24".to_string(),
                    "?".to_string(),
                ],
                options: vec![
                    DemoOption {
                        id: "36".to_string(),
                        label: "36".to_string(),
                    },
                    DemoOption {
                        id: "42".to_string(),
                        label: "42".to_string(),
                    },
                    DemoOption {
                        id: "48".to_string(),
                        label: "48".to_string(),
                    },
                    DemoOption {
                        id: "54".to_string(),
                        label: "54".to_string(),
                    },
                ],
                hint: "Compare each number with the one immediately before it.".to_string(),
            },
            correct_option_id: "48".to_string(),
            explanation: "Each number is doubled: 3, 6, 12, 24 and 48.".to_string(),
        },

        1 => ChallengeDefinition {
            challenge: DemoChallenge {
                id: "alternating-steps".to_string(),
                title: "The Alternating Steps".to_string(),
                prompt: "Look closely at how the values change. What comes next?".to_string(),
                sequence: vec![
                    "2".to_string(),
                    "5".to_string(),
                    "4".to_string(),
                    "7".to_string(),
                    "6".to_string(),
                    "?".to_string(),
                ],
                options: vec![
                    DemoOption {
                        id: "8".to_string(),
                        label: "8".to_string(),
                    },
                    DemoOption {
                        id: "9".to_string(),
                        label: "9".to_string(),
                    },
                    DemoOption {
                        id: "10".to_string(),
                        label: "10".to_string(),
                    },
                    DemoOption {
                        id: "11".to_string(),
                        label: "11".to_string(),
                    },
                ],
                hint: "The sequence alternates between adding three and subtracting one."
                    .to_string(),
            },
            correct_option_id: "9".to_string(),
            explanation: "The steps alternate: +3, -1, +3, -1, +3. The next value is 9."
                .to_string(),
        },

        2 => ChallengeDefinition {
            challenge: DemoChallenge {
                id: "square-sequence".to_string(),
                title: "The Square Sequence".to_string(),
                prompt:
                    "A familiar mathematical pattern is hiding in this sequence. What comes next?"
                        .to_string(),
                sequence: vec![
                    "1".to_string(),
                    "4".to_string(),
                    "9".to_string(),
                    "16".to_string(),
                    "?".to_string(),
                ],
                options: vec![
                    DemoOption {
                        id: "20".to_string(),
                        label: "20".to_string(),
                    },
                    DemoOption {
                        id: "24".to_string(),
                        label: "24".to_string(),
                    },
                    DemoOption {
                        id: "25".to_string(),
                        label: "25".to_string(),
                    },
                    DemoOption {
                        id: "36".to_string(),
                        label: "36".to_string(),
                    },
                ],
                hint: "These numbers are squares of consecutive whole numbers.".to_string(),
            },
            correct_option_id: "25".to_string(),
            explanation: "These are consecutive squares: 1², 2², 3², 4² and 5². The answer is 25."
                .to_string(),
        },

        _ => return None,
    };

    Some(definition)
}

fn create_run_id(sequence: u64) -> String {
    let timestamp = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis())
        .unwrap_or_default();

    format!("demo-{timestamp}-{sequence}")
}

#[tauri::command]
pub fn start_demo_run(
    experience_id: String,
    state: State<'_, ExperienceRuntimeState>,
) -> Result<DemoRunView, String> {
    if experience_id != EXPERIENCE_ID || !is_registered_experience(&experience_id) {
        return Err(format!(
            "Experience '{experience_id}' is not available for execution."
        ));
    }

    let mut store = state
        .store
        .lock()
        .map_err(|_| "Experience runtime state is unavailable.".to_string())?;

    store.next_sequence += 1;

    let run_id = create_run_id(store.next_sequence);

    let record = DemoRunRecord {
        run_id: run_id.clone(),
        experience_id,
        status: DemoRunStatus::Running,
        current_step_index: 0,
        score: 0,
        answers: Vec::new(),
    };

    let view = record.to_view();

    store.runs.insert(run_id, record);

    Ok(view)
}

#[tauri::command]
pub fn get_demo_run(
    run_id: String,
    state: State<'_, ExperienceRuntimeState>,
) -> Result<DemoRunView, String> {
    let store = state
        .store
        .lock()
        .map_err(|_| "Experience runtime state is unavailable.".to_string())?;

    let record = store
        .runs
        .get(&run_id)
        .ok_or_else(|| "The requested experience run was not found.".to_string())?;

    Ok(record.to_view())
}

#[tauri::command]
pub fn submit_demo_answer(
    run_id: String,
    selected_option_id: String,
    state: State<'_, ExperienceRuntimeState>,
) -> Result<DemoRunView, String> {
    let mut store = state
        .store
        .lock()
        .map_err(|_| "Experience runtime state is unavailable.".to_string())?;

    let record = store
        .runs
        .get_mut(&run_id)
        .ok_or_else(|| "The requested experience run was not found.".to_string())?;

    if record.status != DemoRunStatus::Running {
        return Err("This experience run has already completed.".to_string());
    }

    let definition = challenge_for(record.current_step_index)
        .ok_or_else(|| "No active challenge is available.".to_string())?;

    let selected_option = definition
        .challenge
        .options
        .iter()
        .find(|option| option.id == selected_option_id)
        .ok_or_else(|| "The selected answer is not valid.".to_string())?;

    let correct_option = definition
        .challenge
        .options
        .iter()
        .find(|option| option.id == definition.correct_option_id)
        .ok_or_else(|| "The challenge definition is invalid.".to_string())?;

    let is_correct = selected_option.id == definition.correct_option_id;

    let feedback = DemoAnswerFeedback {
        challenge_id: definition.challenge.id,
        challenge_title: definition.challenge.title,
        selected_option_id: selected_option.id.clone(),
        selected_option_label: selected_option.label.clone(),
        correct_option_label: correct_option.label.clone(),
        is_correct,
        explanation: definition.explanation,
    };

    if is_correct {
        record.score += 1;
    }

    record.answers.push(feedback);

    record.current_step_index += 1;

    if record.current_step_index >= TOTAL_STEPS {
        record.status = DemoRunStatus::Completed;
    }

    Ok(record.to_view())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn demo_contains_three_challenges() {
        assert_eq!(TOTAL_STEPS, 3);

        for index in 0..TOTAL_STEPS {
            assert!(challenge_for(index).is_some());
        }

        assert!(challenge_for(TOTAL_STEPS).is_none());
    }

    #[test]
    fn every_challenge_has_a_valid_correct_option() {
        for index in 0..TOTAL_STEPS {
            let definition = challenge_for(index).expect("Expected challenge definition");

            assert!(
                definition
                    .challenge
                    .options
                    .iter()
                    .any(|option| option.id == definition.correct_option_id)
            );

            assert!(!definition.explanation.is_empty());
            assert!(!definition.challenge.hint.is_empty());
        }
    }

    #[test]
    fn challenge_payload_does_not_expose_correct_answer() {
        for index in 0..TOTAL_STEPS {
            let definition = challenge_for(index).expect("Expected challenge definition");

            let payload =
                serde_json::to_value(&definition.challenge).expect("Challenge should serialize");

            assert!(payload.get("correctOptionId").is_none());
        }
    }

    #[test]
    fn run_ids_have_distinct_sequence_values() {
        assert_ne!(create_run_id(1), create_run_id(2));
    }
}
