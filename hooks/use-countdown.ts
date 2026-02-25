import { useState, useEffect, useRef } from "react";

export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  label: string; // ex: "J-4 H-3 M-12", "En cours", "Terminé"
  isLive: boolean;
  isFinished: boolean;
  isToday: boolean;
}

/**
 * Hook de compte à rebours dynamique.
 * - Se met à jour automatiquement chaque minute.
 * - Calcule le nombre de jours / heures / minutes avant le départ d'une course.
 *
 * startDateStr / endDateStr sont au format "YYYY-MM-DD".
 * startTime est au format "HH:MM" en heure locale (optionnel).
 */
export function useCountdown(
  startDateStr?: string,
  endDateStr?: string,
  startTime?: string
): CountdownResult {
  const compute = (): CountdownResult => {
    if (!startDateStr) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        label: "Date inconnue",
        isLive: false,
        isFinished: false,
        isToday: false,
      };
    }

    const now = new Date();

    const [year, month, day] = startDateStr.split("-").map(Number);
    if (!year || !month || !day) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        label: "Date inconnue",
        isLive: false,
        isFinished: false,
        isToday: false,
      };
    }

    let start: Date;
    if (startTime) {
      const [hourPart, minutePart] = startTime.split(":").map(Number);
      const hour = Number.isFinite(hourPart) ? hourPart : 0;
      const minute = Number.isFinite(minutePart) ? minutePart : 0;
      // Date locale avec heure de départ exacte
      start = new Date(year, month - 1, day, hour, minute, 0, 0);
    } else {
      // Fallback si aucune heure n'est fournie : 9h
      start = new Date(year, month - 1, day, 9, 0, 0, 0);
    }

    let end: Date;
    if (endDateStr) {
      const [ey, em, ed] = endDateStr.split("-").map(Number);
      const endBase = new Date(ey, em - 1, ed, start.getHours(), start.getMinutes(), 0, 0);
      // On considère une durée "standard" de 6h pour couvrir la course
      end = new Date(endBase.getTime() + 6 * 60 * 60 * 1000);
    } else {
      end = new Date(start.getTime() + 6 * 60 * 60 * 1000);
    }

    // Course terminée
    if (now > end) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        label: "Terminé",
        isLive: false,
        isFinished: true,
        isToday: false,
      };
    }

    const isToday =
      now.getFullYear() === start.getFullYear() &&
      now.getMonth() === start.getMonth() &&
      now.getDate() === start.getDate();

    // Course en cours
    if (now >= start && now <= end) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        label: "En cours",
        isLive: true,
        isFinished: false,
        isToday,
      };
    }

    // Course à venir
    const diffMs = start.getTime() - now.getTime();
    const totalMinutes = Math.max(0, Math.floor(diffMs / 60000));
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes - days * 24 * 60) / 60);
    const minutes = totalMinutes % 60;

    // >>> Format demandé : J-x H-x M-x <<<
    const label = `J-${days} H-${hours} M-${minutes}`;

    return {
      days,
      hours,
      minutes,
      label,
      isLive: false,
      isFinished: false,
      isToday,
    };
  };

  const [countdown, setCountdown] = useState<CountdownResult>(compute);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Mise à jour immédiate
    setCountdown(compute());

    // Mise à jour toutes les 60 secondes
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    intervalRef.current = setInterval(() => {
      setCountdown(compute());
    }, 60_000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startDateStr, endDateStr, startTime]);

  return countdown;
}