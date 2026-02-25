import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Configuration des notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, any>;
}

/**
 * Service de gestion des notifications push pour les actualités
 */
export const notificationsService = {
  /**
   * Demander les permissions de notification (iOS)
   */
  async requestPermissions() {
    if (Platform.OS === "web") return true;

    const { status } = await Notifications.requestPermissionsAsync();
    return status === "granted";
  },

  /**
   * Envoyer une notification locale immédiatement
   */
  async sendLocalNotification(payload: NotificationPayload) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: "default",
          badge: 1,
        },
        trigger: null, // Immédiat
      });
    } catch (error) {
      console.error("Erreur envoi notification:", error);
    }
  },

  /**
   * Planifier une notification pour plus tard
   */
  async scheduleNotification(
    payload: NotificationPayload,
    delaySeconds: number
  ) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: payload.data || {},
          sound: "default",
          badge: 1,
        },
        trigger: {
          seconds: delaySeconds,
          type: 'time' as const,
        } as any,
      });
    } catch (error) {
      console.error("Erreur planification notification:", error);
    }
  },

  /**
   * Notifier d'une nouvelle actualité
   */
  async notifyNewArticle(
    title: string,
    summary: string,
    articleId: string
  ) {
    await this.sendLocalNotification({
      title: "📰 Nouvelle actualité cyclisme",
      body: `${title}\n${summary.substring(0, 50)}...`,
      data: {
        type: "news",
        articleId,
        timestamp: new Date().toISOString(),
      },
    });
  },

  /**
   * Notifier du compte à rebours d'une course
   */
  async notifyRaceCountdown(raceName: string, daysLeft: number) {
    if (daysLeft === 1) {
      await this.sendLocalNotification({
        title: "🚴 Demain : " + raceName,
        body: "La course commence demain ! Préparez-vous à suivre l'action.",
        data: {
          type: "race_countdown",
          raceName,
          daysLeft,
        },
      });
    }
  },

  /**
   * Notifier du rafraîchissement des actualités
   */
  async notifyNewsRefreshed(newArticleCount: number) {
    if (newArticleCount > 0) {
      await this.sendLocalNotification({
        title: "✨ Actualités mises à jour",
        body: `${newArticleCount} nouvelle${newArticleCount > 1 ? "s" : ""} actualité${newArticleCount > 1 ? "s" : ""} disponible${newArticleCount > 1 ? "s" : ""}`,
        data: {
          type: "news_refreshed",
          count: newArticleCount,
        },
      });
    }
  },

  /**
   * Obtenir le token d'enregistrement pour les notifications push
   */
  async getExpoPushToken() {
    try {
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: "cycling-pro", // À remplacer par votre projectId Expo
      });
      return token.data;
    } catch (error) {
      console.error("Erreur récupération token push:", error);
      return null;
    }
  },

  /**
   * Configurer les listeners de notification
   */
  setupNotificationListeners(
    onNotificationReceived?: (notification: Notifications.Notification) => void,
    onNotificationTapped?: (response: Notifications.NotificationResponse) => void
  ) {
    // Notification reçue en avant-plan
    const subscription1 = Notifications.addNotificationReceivedListener(
      (notification) => {
        onNotificationReceived?.(notification);
      }
    );

    // Notification tapée
    const subscription2 = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        onNotificationTapped?.(response);
      }
    );

    // Retourner fonction de nettoyage
    return () => {
      subscription1.remove();
      subscription2.remove();
    };
  },
};
