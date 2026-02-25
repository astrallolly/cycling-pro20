import { useEffect, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";
import { notificationsService } from "@/services/notifications-service";
import { getLatestNews } from "@/data/news";

/**
 * Hook pour gérer les notifications des actualités
 * - Demande les permissions au premier lancement
 * - Notifie quand de nouvelles actualités sont disponibles
 * - Rafraîchit les actualités en arrière-plan
 */
export function useNewsNotifications() {
  const appStateRef = useRef<AppStateStatus>("active");
  const lastCheckRef = useRef<number>(0);

  useEffect(() => {
    // Demander les permissions au premier lancement
    notificationsService.requestPermissions();

    // Écouter les changements d'état de l'app
    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, []);

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (appStateRef.current !== "active" && nextAppState === "active") {
      // App revient au premier plan
      checkForNewArticles();
    }
    appStateRef.current = nextAppState;
  };

  const checkForNewArticles = async () => {
    const now = Date.now();
    // Vérifier au maximum une fois par minute
    if (now - lastCheckRef.current < 60000) {
      return;
    }

    lastCheckRef.current = now;

    try {
      const allNews = getLatestNews();
      // Notifier de nouvelles actualités (simulation)
      if (allNews.length > 0) {
        await notificationsService.notifyNewsRefreshed(1);
      }
    } catch (error) {
      console.error("Erreur vérification actualités:", error);
    }
  };

  return {
    checkForNewArticles,
  };
}

export default useNewsNotifications;
