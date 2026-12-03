"use client";

import { useCallback, useEffect, useState } from "react";

import { sendTestNotification } from "@/lib/notifications";
import type { NotificationPermissionState } from "@/lib/types";

function requestNativePermission(): Promise<NotificationPermission> {
  return new Promise((resolve) => {
    try {
      const result = Notification.requestPermission((permission) =>
        resolve(permission),
      );

      if (result && typeof result.then === "function") {
        result
          .then(resolve)
          .catch(() => resolve(Notification.permission));
      }
    } catch {
      resolve(Notification.permission);
    }
  });
}

interface UseNotificationsResult {
  permission: NotificationPermissionState;
  requestPermission: () => Promise<NotificationPermission | "unsupported">;
  sendTestNotification: () => Promise<boolean>;
}

export function useNotifications(): UseNotificationsResult {
  const [permission, setPermission] =
    useState<NotificationPermissionState>("default");

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      // El permiso solo puede leerse en el cliente después de hidratar.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPermission("unsupported");

      return;
    }

    setPermission(Notification.permission);
  }, []);

  const requestPermission = useCallback(async (): Promise<
    NotificationPermission | "unsupported"
  > => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");

      return "unsupported";
    }

    try {
      const result =
        Notification.permission === "default"
          ? await requestNativePermission()
          : Notification.permission;

      setPermission(result);

      return result;
    } catch {
      const current = Notification.permission;

      setPermission(current);

      return current;
    }
  }, []);

  const sendTest = useCallback(async () => sendTestNotification(), []);

  return {
    permission,
    requestPermission,
    sendTestNotification: sendTest,
  };
}
