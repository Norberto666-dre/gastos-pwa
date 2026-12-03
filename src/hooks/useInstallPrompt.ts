"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

type InstallOutcome = "accepted" | "dismissed" | null;

interface UseInstallPromptResult {
  canInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  promptInstall: () => Promise<InstallOutcome>;
}

export function useInstallPrompt(): UseInstallPromptResult {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const navigatorWithStandalone = window.navigator as Navigator & {
      standalone?: boolean;
    };
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      navigatorWithStandalone.standalone === true;
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIPadOS =
      /macintosh/.test(userAgent) && window.navigator.maxTouchPoints > 1;
    const isIOSDevice =
      /iphone|ipad|ipod/.test(userAgent) || isIPadOS;

    // Sincronizamos con APIs del navegador que no existen durante el SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsIOS(isIOSDevice);
    setIsInstalled(standalone);

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      setCanInstall(true);
    };

    const handleAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstall(false);
      setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<InstallOutcome> => {
    const promptEvent = deferredPromptRef.current;

    if (!promptEvent) return null;

    deferredPromptRef.current = null;
    setCanInstall(false);

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;

      return choice.outcome;
    } catch (error) {
      console.warn("No se pudo abrir el instalador", error);

      return null;
    }
  }, []);

  return { canInstall, isInstalled, isIOS, promptInstall };
}
