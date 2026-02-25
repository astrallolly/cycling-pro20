import { useEffect, useRef, useCallback } from "react";
import { AppState, AppStateStatus, Platform } from "react-native";

/**
 * Hook qui appelle un callback chaque fois que l'application revient en premier plan.
 * Fonctionne sur iOS, Android et Web (visibilitychange).
 */
export function useAppFocus(onFocus: () => void) {
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const onFocusRef = useRef(onFocus);

  // Toujours garder la ref à jour sans re-subscribe
  useEffect(() => {
    onFocusRef.current = onFocus;
  });

  const handleChange = useCallback((nextState: AppStateStatus) => {
    if (
      appState.current.match(/inactive|background/) &&
      nextState === "active"
    ) {
      onFocusRef.current();
    }
    appState.current = nextState;
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") {
      // Sur web, on utilise l'API Page Visibility
      const handleVisibility = () => {
        if (!document.hidden) {
          onFocusRef.current();
        }
      };
      document.addEventListener("visibilitychange", handleVisibility);
      return () => document.removeEventListener("visibilitychange", handleVisibility);
    }

    const subscription = AppState.addEventListener("change", handleChange);
    return () => subscription.remove();
  }, [handleChange]);
}
