const NOTIFICATION_ICON = "/icons/icon-192.png";

export interface BudgetAlertContent {
  title: string;
  body: string;
}

export function getBudgetAlertContent(
  percent: number,
  spent: number,
  budget: number,
): BudgetAlertContent {
  const safePercent = Number.isFinite(percent) ? percent : 0;
  const safeSpent = Number.isFinite(spent) ? spent : 0;
  const safeBudget = Number.isFinite(budget) ? budget : 0;

  if (safePercent >= 100) {
    const overBudget = Math.max(0, safeSpent - safeBudget);

    return {
      title: "🚨 Presupuesto superado",
      body: `Has superado tu presupuesto por $${overBudget.toFixed(2)}. Gastado: $${safeSpent.toFixed(2)} de $${safeBudget.toFixed(2)}.`,
    };
  }

  const remaining = Math.max(0, safeBudget - safeSpent);

  return {
    title: "⚠️ Presupuesto al límite",
    body: `Has consumido el ${Math.round(safePercent)}% de tu presupuesto. Te quedan $${remaining.toFixed(2)}.`,
  };
}

async function getActiveRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  try {
    const existing = await navigator.serviceWorker.getRegistration("/");

    if (!existing) return null;
    if (existing.active) return existing;

    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => {
        window.setTimeout(() => resolve(null), 3000);
      }),
    ]);
  } catch (error) {
    console.warn("No se pudo obtener el Service Worker", error);

    return null;
  }
}

function canNotify(): boolean {
  return (
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    Notification.permission === "granted"
  );
}

export async function sendBudgetAlert(
  percent: number,
  spent: number,
  budget: number,
): Promise<boolean> {
  if (!canNotify()) return false;

  const registration = await getActiveRegistration();

  if (!registration) return false;

  try {
    if (registration.active) {
      registration.active.postMessage({
        type: "BUDGET_ALERT",
        percent,
        spent,
        budget,
      });

      return true;
    }

    const { title, body } = getBudgetAlertContent(percent, spent, budget);

    await registration.showNotification(title, {
      body,
      icon: NOTIFICATION_ICON,
      badge: NOTIFICATION_ICON,
      tag: "budget-alert",
      data: { url: "/" },
    });

    return true;
  } catch (error) {
    console.warn("No se pudo enviar la notificación de presupuesto", error);

    return false;
  }
}

export async function sendTestNotification(): Promise<boolean> {
  if (!canNotify()) return false;

  const registration = await getActiveRegistration();

  if (!registration) return false;

  try {
    if (registration.active) {
      registration.active.postMessage({ type: "TEST_NOTIFICATION" });

      return true;
    }

    await registration.showNotification("🔔 Alertas activas", {
      body: "Las notificaciones de presupuesto están funcionando.",
      icon: NOTIFICATION_ICON,
      badge: NOTIFICATION_ICON,
      tag: "budget-test",
      data: { url: "/" },
    });

    return true;
  } catch (error) {
    console.warn("No se pudo enviar la notificación de prueba", error);

    return false;
  }
}
