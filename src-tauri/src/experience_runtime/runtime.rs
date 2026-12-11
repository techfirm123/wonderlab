use std::{
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use sqlx::{FromRow, Sqlite, SqlitePool, Transaction};
use tauri::State;

use super::registry::is_registered_experience;
use crate::database::connection::DatabaseState;

const EXPERIENCE_ID: &str = "pattern-observatory";
const EXPERIENCE_VERSION: &str = "1.0.0";
const TOTAL_STEPS: usize = 3;

static NEXT_RUN_SEQUENCE: AtomicU64 = AtomicU64::new(1);

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum DemoRunStatus {
    Running,
    Completed,
    Abandoned,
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

#[derive(Clone, Debug, Serialize, Deserialize)]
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

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DemoRunEvent {
    pub event_id: String,
    pub sequence: i64,
    pub event_type: String,
    pub payload: Value,
    pub occurred_at_ms: i64,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SessionSnapshot {
    current_step_index: usize,
    score: usize,
    answers: Vec<DemoAnswerFeedback>,
}

#[derive(Debug, FromRow)]
struct StoredSession {
    session_id: String,
    experience_id: String,
    status: String,
    state_json: String,
    current_step_index: i64,
    completed_steps: i64,
    total_steps: i64,
    score: i64,
}

#[derive(Debug, FromRow)]
struct StoredEvent {
    event_id: String,
    sequence: i64,
    event_type: String,
    payload_json: String,
    occurred_at_ms: i64,
}

#[derive(Clone)]
struct ChallengeDefinition {
    challenge: DemoChallenge,
    correct_option_id: String,
    explanation: String,
}

fn current_time_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_millis() as i64)
        .unwrap_or_default()
}

fn create_run_id() -> String {
    let timestamp = current_time_ms();
    let sequence = NEXT_RUN_SEQUENCE.fetch_add(1, Ordering::Relaxed);

    format!("demo-{timestamp}-{sequence}")
}

fn status_from_database(status: &str) -> Result<DemoRunStatus, String> {
    match status {
        "running" => Ok(DemoRunStatus::Running),
        "completed" => Ok(DemoRunStatus::Completed),
        "abandoned" => Ok(DemoRunStatus::Abandoned),
        _ => Err(format!(
            "The stored experience session has an unsupported status: '{status}'."
        )),
    }
}

fn stored_session_to_view(session: &StoredSession) -> Result<DemoRunView, String> {
    let snapshot: SessionSnapshot = serde_json::from_str(&session.state_json)
        .map_err(|error| format!("Could not restore experience session state: {error}"))?;

    let status = status_from_database(&session.status)?;

    let current_step_index = usize::try_from(session.current_step_index)
        .map_err(|error| format!("Stored current step is invalid: {error}"))?;

    let completed_steps = usize::try_from(session.completed_steps)
        .map_err(|error| format!("Stored completed-step count is invalid: {error}"))?;

    let total_steps = usize::try_from(session.total_steps)
        .map_err(|error| format!("Stored total-step count is invalid: {error}"))?;

    let score = usize::try_from(session.score)
        .map_err(|error| format!("Stored session score is invalid: {error}"))?;

    let current_challenge = if status == DemoRunStatus::Running {
        challenge_for(current_step_index).map(|definition| definition.challenge)
    } else {
        None
    };

    let current_step = if status == DemoRunStatus::Completed {
        total_steps
    } else {
        current_step_index.saturating_add(1).min(total_steps)
    };

    Ok(DemoRunView {
        run_id: session.session_id.clone(),
        experience_id: session.experience_id.clone(),
        status,
        current_step,
        completed_steps,
        total_steps,
        score,
        current_challenge,
        last_feedback: snapshot.answers.last().cloned(),
    })
}

/// Starts a write transaction immediately instead of using SQLite's
/// default deferred transaction.
///
/// This is important for read-then-write operations. In WAL mode,
/// concurrent deferred transactions can both establish read snapshots
/// and then fail when attempting to upgrade those snapshots to writers.
async fn begin_write_transaction(
    pool: &SqlitePool,
    operation: &str,
) -> Result<Transaction<'static, Sqlite>, String> {
    pool.begin_with("BEGIN IMMEDIATE").await.map_err(|error| {
        format!("Could not acquire SQLite write transaction for {operation}: {error}")
    })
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

async fn fetch_session(pool: &SqlitePool, run_id: &str) -> Result<StoredSession, String> {
    sqlx::query_as::<_, StoredSession>(
        "SELECT
            session_id,
            experience_id,
            status,
            state_json,
            current_step_index,
            completed_steps,
            total_steps,
            score
         FROM experience_sessions
         WHERE session_id = ?",
    )
    .bind(run_id)
    .fetch_optional(pool)
    .await
    .map_err(|error| format!("Could not read the experience session: {error}"))?
    .ok_or_else(|| "The requested experience session was not found.".to_string())
}

async fn append_event(
    transaction: &mut Transaction<'_, Sqlite>,
    session_id: &str,
    event_type: &str,
    payload: &Value,
    occurred_at_ms: i64,
) -> Result<(), String> {
    let sequence: i64 = sqlx::query_scalar(
        "SELECT COALESCE(MAX(sequence), 0) + 1
         FROM experience_events
         WHERE session_id = ?",
    )
    .bind(session_id)
    .fetch_one(&mut **transaction)
    .await
    .map_err(|error| format!("Could not determine the next event sequence: {error}"))?;

    let event_id = format!("{session_id}-event-{sequence}");

    let payload_json = serde_json::to_string(payload)
        .map_err(|error| format!("Could not serialize experience event: {error}"))?;

    sqlx::query(
        "INSERT INTO experience_events (
            event_id,
            session_id,
            sequence,
            event_type,
            payload_json,
            occurred_at_ms
         )
         VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(event_id)
    .bind(session_id)
    .bind(sequence)
    .bind(event_type)
    .bind(payload_json)
    .bind(occurred_at_ms)
    .execute(&mut **transaction)
    .await
    .map_err(|error| format!("Could not persist experience event: {error}"))?;

    Ok(())
}

async fn start_demo_run_with_pool(
    pool: &SqlitePool,
    experience_id: String,
) -> Result<DemoRunView, String> {
    if !is_registered_experience(&experience_id) || experience_id != EXPERIENCE_ID {
        return Err(format!(
            "Experience '{experience_id}' is not available for execution."
        ));
    }

    let run_id = create_run_id();
    let now = current_time_ms();

    let snapshot = SessionSnapshot {
        current_step_index: 0,
        score: 0,
        answers: Vec::new(),
    };

    let state_json = serde_json::to_string(&snapshot)
        .map_err(|error| format!("Could not serialize initial session state: {error}"))?;

    let mut transaction = begin_write_transaction(pool, "starting a session").await?;

    sqlx::query(
        "INSERT INTO experience_sessions (
            session_id,
            experience_id,
            experience_version,
            status,
            state_json,
            current_step_index,
            completed_steps,
            total_steps,
            score,
            created_at_ms,
            updated_at_ms,
            last_activity_at_ms,
            started_at_ms
         )
         VALUES (?, ?, ?, 'running', ?, 0, 0, ?, 0, ?, ?, ?, ?)",
    )
    .bind(&run_id)
    .bind(&experience_id)
    .bind(EXPERIENCE_VERSION)
    .bind(&state_json)
    .bind(TOTAL_STEPS as i64)
    .bind(now)
    .bind(now)
    .bind(now)
    .bind(now)
    .execute(&mut *transaction)
    .await
    .map_err(|error| format!("Could not create experience session: {error}"))?;

    append_event(
        &mut transaction,
        &run_id,
        "session_started",
        &json!({
            "experienceId": experience_id,
            "experienceVersion": EXPERIENCE_VERSION,
            "totalSteps": TOTAL_STEPS
        }),
        now,
    )
    .await?;

    transaction
        .commit()
        .await
        .map_err(|error| format!("Could not commit experience session: {error}"))?;

    let stored = StoredSession {
        session_id: run_id,
        experience_id,
        status: "running".to_string(),
        state_json,
        current_step_index: 0,
        completed_steps: 0,
        total_steps: TOTAL_STEPS as i64,
        score: 0,
    };

    stored_session_to_view(&stored)
}

async fn get_demo_run_with_pool(pool: &SqlitePool, run_id: &str) -> Result<DemoRunView, String> {
    let session = fetch_session(pool, run_id).await?;
    stored_session_to_view(&session)
}

async fn get_latest_demo_run_with_pool(
    pool: &SqlitePool,
    experience_id: &str,
) -> Result<Option<DemoRunView>, String> {
    let session = sqlx::query_as::<_, StoredSession>(
        "SELECT
            session_id,
            experience_id,
            status,
            state_json,
            current_step_index,
            completed_steps,
            total_steps,
            score
         FROM experience_sessions
         WHERE experience_id = ?
           AND status = 'running'
         ORDER BY
            last_activity_at_ms DESC,
            created_at_ms DESC,
            session_id DESC
         LIMIT 1",
    )
    .bind(experience_id)
    .fetch_optional(pool)
    .await
    .map_err(|error| format!("Could not find an unfinished experience session: {error}"))?;

    session.as_ref().map(stored_session_to_view).transpose()
}

async fn resume_demo_run_with_pool(pool: &SqlitePool, run_id: &str) -> Result<DemoRunView, String> {
    let mut transaction = begin_write_transaction(pool, "resuming a session").await?;

    let session = sqlx::query_as::<_, StoredSession>(
        "SELECT
            session_id,
            experience_id,
            status,
            state_json,
            current_step_index,
            completed_steps,
            total_steps,
            score
         FROM experience_sessions
         WHERE session_id = ?",
    )
    .bind(run_id)
    .fetch_optional(&mut *transaction)
    .await
    .map_err(|error| format!("Could not load session for resuming: {error}"))?
    .ok_or_else(|| "The requested experience session was not found.".to_string())?;

    if session.status == "running" {
        let now = current_time_ms();

        sqlx::query(
            "UPDATE experience_sessions
             SET updated_at_ms = ?,
                 last_activity_at_ms = ?
             WHERE session_id = ?",
        )
        .bind(now)
        .bind(now)
        .bind(run_id)
        .execute(&mut *transaction)
        .await
        .map_err(|error| format!("Could not update resumed session activity: {error}"))?;

        append_event(
            &mut transaction,
            run_id,
            "session_resumed",
            &json!({
                "experienceId": session.experience_id
            }),
            now,
        )
        .await?;
    }

    transaction
        .commit()
        .await
        .map_err(|error| format!("Could not commit session-resume transaction: {error}"))?;

    stored_session_to_view(&session)
}

async fn submit_demo_answer_with_pool(
    pool: &SqlitePool,
    run_id: &str,
    selected_option_id: &str,
) -> Result<DemoRunView, String> {
    let mut transaction = begin_write_transaction(pool, "submitting an answer").await?;

    let session = sqlx::query_as::<_, StoredSession>(
        "SELECT
            session_id,
            experience_id,
            status,
            state_json,
            current_step_index,
            completed_steps,
            total_steps,
            score
         FROM experience_sessions
         WHERE session_id = ?",
    )
    .bind(run_id)
    .fetch_optional(&mut *transaction)
    .await
    .map_err(|error| format!("Could not load experience session: {error}"))?
    .ok_or_else(|| "The requested experience session was not found.".to_string())?;

    if session.status != "running" {
        return Err("This experience session is not currently running.".to_string());
    }

    let mut snapshot: SessionSnapshot = serde_json::from_str(&session.state_json)
        .map_err(|error| format!("Could not restore experience session state: {error}"))?;

    let stored_step_index = usize::try_from(session.current_step_index)
        .map_err(|error| format!("Stored current step is invalid: {error}"))?;

    if snapshot.current_step_index != stored_step_index {
        return Err("The stored session progress is inconsistent.".to_string());
    }

    let definition = challenge_for(snapshot.current_step_index)
        .ok_or_else(|| "No active challenge is available.".to_string())?;

    let selected_option = definition
        .challenge
        .options
        .iter()
        .find(|option| option.id == selected_option_id)
        .cloned()
        .ok_or_else(|| "The selected answer is not valid.".to_string())?;

    let correct_option = definition
        .challenge
        .options
        .iter()
        .find(|option| option.id == definition.correct_option_id)
        .ok_or_else(|| "The challenge definition is invalid.".to_string())?;

    let is_correct = selected_option.id == definition.correct_option_id;

    let feedback = DemoAnswerFeedback {
        challenge_id: definition.challenge.id.clone(),
        challenge_title: definition.challenge.title.clone(),
        selected_option_id: selected_option.id,
        selected_option_label: selected_option.label,
        correct_option_label: correct_option.label.clone(),
        is_correct,
        explanation: definition.explanation.clone(),
    };

    if is_correct {
        snapshot.score += 1;
    }

    snapshot.answers.push(feedback.clone());
    snapshot.current_step_index += 1;

    let completed = snapshot.current_step_index >= TOTAL_STEPS;
    let new_status = if completed { "completed" } else { "running" };

    let state_json = serde_json::to_string(&snapshot)
        .map_err(|error| format!("Could not serialize updated session state: {error}"))?;

    let now = current_time_ms();

    let completed_at_ms = if completed { Some(now) } else { None };

    sqlx::query(
        "UPDATE experience_sessions
         SET status = ?,
             state_json = ?,
             current_step_index = ?,
             completed_steps = ?,
             score = ?,
             updated_at_ms = ?,
             last_activity_at_ms = ?,
             completed_at_ms = COALESCE(?, completed_at_ms)
         WHERE session_id = ?",
    )
    .bind(new_status)
    .bind(&state_json)
    .bind(snapshot.current_step_index as i64)
    .bind(snapshot.answers.len() as i64)
    .bind(snapshot.score as i64)
    .bind(now)
    .bind(now)
    .bind(completed_at_ms)
    .bind(run_id)
    .execute(&mut *transaction)
    .await
    .map_err(|error| format!("Could not persist experience progress: {error}"))?;

    append_event(
        &mut transaction,
        run_id,
        "answer_submitted",
        &json!({
            "challengeId": feedback.challenge_id,
            "challengeTitle": feedback.challenge_title,
            "selectedOptionId": feedback.selected_option_id,
            "selectedOptionLabel": feedback.selected_option_label,
            "correctOptionLabel": feedback.correct_option_label,
            "isCorrect": feedback.is_correct,
            "explanation": feedback.explanation,
            "completedSteps": snapshot.answers.len(),
            "score": snapshot.score
        }),
        now,
    )
    .await?;

    if completed {
        append_event(
            &mut transaction,
            run_id,
            "session_completed",
            &json!({
                "score": snapshot.score,
                "totalSteps": TOTAL_STEPS
            }),
            now,
        )
        .await?;
    }

    transaction
        .commit()
        .await
        .map_err(|error| format!("Could not commit submitted answer: {error}"))?;

    let updated_session = StoredSession {
        session_id: session.session_id,
        experience_id: session.experience_id,
        status: new_status.to_string(),
        state_json,
        current_step_index: snapshot.current_step_index as i64,
        completed_steps: snapshot.answers.len() as i64,
        total_steps: session.total_steps,
        score: snapshot.score as i64,
    };

    stored_session_to_view(&updated_session)
}

async fn abandon_demo_run_with_pool(
    pool: &SqlitePool,
    run_id: &str,
) -> Result<DemoRunView, String> {
    let mut transaction = begin_write_transaction(pool, "abandoning a session").await?;

    let mut session = sqlx::query_as::<_, StoredSession>(
        "SELECT
            session_id,
            experience_id,
            status,
            state_json,
            current_step_index,
            completed_steps,
            total_steps,
            score
         FROM experience_sessions
         WHERE session_id = ?",
    )
    .bind(run_id)
    .fetch_optional(&mut *transaction)
    .await
    .map_err(|error| format!("Could not load experience session: {error}"))?
    .ok_or_else(|| "The requested experience session was not found.".to_string())?;

    match session.status.as_str() {
        "completed" => {
            return Err("A completed experience session cannot be abandoned.".to_string());
        }
        "abandoned" => {
            transaction
                .commit()
                .await
                .map_err(|error| format!("Could not finish session transaction: {error}"))?;

            return stored_session_to_view(&session);
        }
        "running" => {}
        other => {
            return Err(format!("Cannot abandon a session with status '{other}'."));
        }
    }

    let now = current_time_ms();

    sqlx::query(
        "UPDATE experience_sessions
         SET status = 'abandoned',
             updated_at_ms = ?,
             last_activity_at_ms = ?,
             abandoned_at_ms = ?
         WHERE session_id = ?",
    )
    .bind(now)
    .bind(now)
    .bind(now)
    .bind(run_id)
    .execute(&mut *transaction)
    .await
    .map_err(|error| format!("Could not abandon experience session: {error}"))?;

    append_event(
        &mut transaction,
        run_id,
        "session_abandoned",
        &json!({
            "completedSteps": session.completed_steps,
            "score": session.score
        }),
        now,
    )
    .await?;

    transaction
        .commit()
        .await
        .map_err(|error| format!("Could not commit session abandonment: {error}"))?;

    session.status = "abandoned".to_string();

    stored_session_to_view(&session)
}

async fn list_demo_run_events_with_pool(
    pool: &SqlitePool,
    run_id: &str,
) -> Result<Vec<DemoRunEvent>, String> {
    // Confirm that the session exists before returning its event history.
    let _session = fetch_session(pool, run_id).await?;

    let stored_events = sqlx::query_as::<_, StoredEvent>(
        "SELECT
            event_id,
            sequence,
            event_type,
            payload_json,
            occurred_at_ms
         FROM experience_events
         WHERE session_id = ?
         ORDER BY sequence ASC",
    )
    .bind(run_id)
    .fetch_all(pool)
    .await
    .map_err(|error| format!("Could not read experience event history: {error}"))?;

    stored_events
        .into_iter()
        .map(|event| {
            let payload: Value = serde_json::from_str(&event.payload_json)
                .map_err(|error| format!("Could not decode experience event: {error}"))?;

            Ok(DemoRunEvent {
                event_id: event.event_id,
                sequence: event.sequence,
                event_type: event.event_type,
                payload,
                occurred_at_ms: event.occurred_at_ms,
            })
        })
        .collect()
}

#[tauri::command]
pub async fn start_demo_run(
    experience_id: String,
    state: State<'_, DatabaseState>,
) -> Result<DemoRunView, String> {
    start_demo_run_with_pool(state.pool(), experience_id).await
}

#[tauri::command]
pub async fn get_demo_run(
    run_id: String,
    state: State<'_, DatabaseState>,
) -> Result<DemoRunView, String> {
    get_demo_run_with_pool(state.pool(), &run_id).await
}

#[tauri::command]
pub async fn get_latest_demo_run(
    experience_id: String,
    state: State<'_, DatabaseState>,
) -> Result<Option<DemoRunView>, String> {
    get_latest_demo_run_with_pool(state.pool(), &experience_id).await
}

#[tauri::command]
pub async fn resume_demo_run(
    run_id: String,
    state: State<'_, DatabaseState>,
) -> Result<DemoRunView, String> {
    resume_demo_run_with_pool(state.pool(), &run_id).await
}

#[tauri::command]
pub async fn submit_demo_answer(
    run_id: String,
    selected_option_id: String,
    state: State<'_, DatabaseState>,
) -> Result<DemoRunView, String> {
    submit_demo_answer_with_pool(state.pool(), &run_id, &selected_option_id).await
}

#[tauri::command]
pub async fn abandon_demo_run(
    run_id: String,
    state: State<'_, DatabaseState>,
) -> Result<DemoRunView, String> {
    abandon_demo_run_with_pool(state.pool(), &run_id).await
}

#[tauri::command]
pub async fn list_demo_run_events(
    run_id: String,
    state: State<'_, DatabaseState>,
) -> Result<Vec<DemoRunEvent>, String> {
    list_demo_run_events_with_pool(state.pool(), &run_id).await
}

#[cfg(test)]
mod tests {
    use super::*;

    use crate::database::connection::initialize_database;

    use std::{fs, path::PathBuf};

    fn test_database_path(test_name: &str) -> (PathBuf, PathBuf) {
        let timestamp = current_time_ms();

        let directory = std::env::temp_dir().join(format!(
            "wonderlab-{test_name}-{}-{timestamp}",
            std::process::id()
        ));

        let database_path = directory.join("wonderlab.sqlite3");

        (directory, database_path)
    }

    #[test]
    fn persistent_session_resumes_and_records_ordered_events() {
        tauri::async_runtime::block_on(async {
            let (directory, database_path) = test_database_path("persistent-session");

            let database = initialize_database(&database_path)
                .await
                .expect("Test database should initialize.");

            let pool = database.pool().clone();
            drop(database);

            let started = start_demo_run_with_pool(&pool, EXPERIENCE_ID.to_string())
                .await
                .expect("Session should start.");

            assert_eq!(started.status, DemoRunStatus::Running);
            assert_eq!(started.completed_steps, 0);
            assert!(started.current_challenge.is_some());

            let latest = get_latest_demo_run_with_pool(&pool, EXPERIENCE_ID)
                .await
                .expect("Latest session lookup should succeed.")
                .expect("An active session should exist.");

            assert_eq!(latest.run_id, started.run_id);

            let first_answer = submit_demo_answer_with_pool(&pool, &started.run_id, "48")
                .await
                .expect("First answer should be accepted.");

            assert_eq!(first_answer.completed_steps, 1);
            assert_eq!(first_answer.score, 1);
            assert_eq!(first_answer.status, DemoRunStatus::Running);

            let resumed = resume_demo_run_with_pool(&pool, &started.run_id)
                .await
                .expect("Session should resume.");

            assert_eq!(resumed.completed_steps, 1);
            assert_eq!(resumed.score, 1);
            assert_eq!(
                resumed
                    .current_challenge
                    .as_ref()
                    .map(|item| item.id.as_str()),
                Some("alternating-steps"),
            );

            let second_answer = submit_demo_answer_with_pool(&pool, &started.run_id, "9")
                .await
                .expect("Second answer should be accepted.");

            assert_eq!(second_answer.completed_steps, 2);
            assert_eq!(second_answer.score, 2);

            let completed = submit_demo_answer_with_pool(&pool, &started.run_id, "25")
                .await
                .expect("Third answer should be accepted.");

            assert_eq!(completed.status, DemoRunStatus::Completed);
            assert_eq!(completed.completed_steps, 3);
            assert_eq!(completed.score, 3);
            assert!(completed.current_challenge.is_none());

            let latest_after_completion = get_latest_demo_run_with_pool(&pool, EXPERIENCE_ID)
                .await
                .expect("Latest session lookup should succeed.");

            assert!(latest_after_completion.is_none());

            let events = list_demo_run_events_with_pool(&pool, &started.run_id)
                .await
                .expect("Event history should be available.");

            let event_types: Vec<&str> = events
                .iter()
                .map(|event| event.event_type.as_str())
                .collect();

            assert_eq!(
                event_types,
                vec![
                    "session_started",
                    "answer_submitted",
                    "session_resumed",
                    "answer_submitted",
                    "answer_submitted",
                    "session_completed"
                ]
            );

            for (index, event) in events.iter().enumerate() {
                assert_eq!(event.sequence, (index + 1) as i64);
            }

            // Simulate closing and reopening the application database.
            pool.close().await;

            let reopened_database = initialize_database(&database_path)
                .await
                .expect("Database should reopen.");

            let reopened_pool = reopened_database.pool().clone();
            drop(reopened_database);

            let restored = get_demo_run_with_pool(&reopened_pool, &started.run_id)
                .await
                .expect("Completed session should survive reopening.");

            assert_eq!(restored.status, DemoRunStatus::Completed);
            assert_eq!(restored.completed_steps, 3);
            assert_eq!(restored.score, 3);
            assert_eq!(
                restored
                    .last_feedback
                    .as_ref()
                    .map(|item| item.challenge_id.as_str()),
                Some("square-sequence"),
            );

            reopened_pool.close().await;

            let _ = fs::remove_dir_all(&directory);
        });
    }

    #[test]
    fn simultaneous_resume_requests_are_serialized() {
        tauri::async_runtime::block_on(async {
            let (directory, database_path) = test_database_path("concurrent-resume");

            let database = initialize_database(&database_path)
                .await
                .expect("Test database should initialize.");

            let pool = database.pool().clone();
            drop(database);

            let started = start_demo_run_with_pool(&pool, EXPERIENCE_ID.to_string())
                .await
                .expect("Session should start.");

            let first_pool = pool.clone();
            let first_run_id = started.run_id.clone();

            let second_pool = pool.clone();
            let second_run_id = started.run_id.clone();

            let first_request = tauri::async_runtime::spawn(async move {
                resume_demo_run_with_pool(&first_pool, &first_run_id).await
            });

            let second_request = tauri::async_runtime::spawn(async move {
                resume_demo_run_with_pool(&second_pool, &second_run_id).await
            });

            let first_result = first_request
                .await
                .expect("First resume task should not panic.");

            let second_result = second_request
                .await
                .expect("Second resume task should not panic.");

            assert!(
                first_result.is_ok(),
                "First resume should succeed: {first_result:?}"
            );

            assert!(
                second_result.is_ok(),
                "Second resume should succeed: {second_result:?}"
            );

            let events = list_demo_run_events_with_pool(&pool, &started.run_id)
                .await
                .expect("Event history should be available.");

            let event_types: Vec<&str> = events
                .iter()
                .map(|event| event.event_type.as_str())
                .collect();

            assert_eq!(
                event_types,
                vec!["session_started", "session_resumed", "session_resumed"]
            );

            for (index, event) in events.iter().enumerate() {
                assert_eq!(event.sequence, (index + 1) as i64);
            }

            pool.close().await;

            let _ = fs::remove_dir_all(&directory);
        });
    }

    #[test]
    fn abandoned_session_is_not_returned_as_resumable() {
        tauri::async_runtime::block_on(async {
            let (directory, database_path) = test_database_path("abandoned-session");

            let database = initialize_database(&database_path)
                .await
                .expect("Test database should initialize.");

            let pool = database.pool().clone();
            drop(database);

            let started = start_demo_run_with_pool(&pool, EXPERIENCE_ID.to_string())
                .await
                .expect("Session should start.");

            let abandoned = abandon_demo_run_with_pool(&pool, &started.run_id)
                .await
                .expect("Session should be abandoned.");

            assert_eq!(abandoned.status, DemoRunStatus::Abandoned);

            let latest = get_latest_demo_run_with_pool(&pool, EXPERIENCE_ID)
                .await
                .expect("Latest session lookup should succeed.");

            assert!(latest.is_none());

            let events = list_demo_run_events_with_pool(&pool, &started.run_id)
                .await
                .expect("Abandoned session should retain event history.");

            assert_eq!(events.len(), 2);
            assert_eq!(events[0].event_type, "session_started");
            assert_eq!(events[1].event_type, "session_abandoned");

            pool.close().await;

            let _ = fs::remove_dir_all(&directory);
        });
    }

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
        assert_ne!(create_run_id(), create_run_id());
    }
}
