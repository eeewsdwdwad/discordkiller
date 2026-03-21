use tauri::Manager;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_audio_state_initialization() {
        use std::sync::Mutex;

        let state = crate::AppState {
            is_muted: Mutex::new(false),
            is_deafened: Mutex::new(false),
        };

        assert_eq!(*state.is_muted.lock().unwrap(), false);
        assert_eq!(*state.is_deafened.lock().unwrap(), false);
    }

    #[test]
    fn test_toggle_mute() {
        use std::sync::Mutex;

        let state = crate::AppState {
            is_muted: Mutex::new(false),
            is_deafened: Mutex::new(false),
        };

        // Toggle mute on
        {
            let mut is_muted = state.is_muted.lock().unwrap();
            *is_muted = !*is_muted;
            assert_eq!(*is_muted, true);
        }

        // Toggle mute off
        {
            let mut is_muted = state.is_muted.lock().unwrap();
            *is_muted = !*is_muted;
            assert_eq!(*is_muted, false);
        }
    }

    #[test]
    fn test_toggle_deafen() {
        use std::sync::Mutex;

        let state = crate::AppState {
            is_muted: Mutex::new(false),
            is_deafened: Mutex::new(false),
        };

        // Toggle deafen on
        {
            let mut is_deafened = state.is_deafened.lock().unwrap();
            *is_deafened = !*is_deafened;
            assert_eq!(*is_deafened, true);
        }

        // Toggle deafen off
        {
            let mut is_deafened = state.is_deafened.lock().unwrap();
            *is_deafened = !*is_deafened;
            assert_eq!(*is_deafened, false);
        }
    }
}
