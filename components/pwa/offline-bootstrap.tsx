"use client";

import { useEffect } from "react";
import { flushQueue, QUEUE_EVENT } from "@/lib/offline-queue";

export const CONNECTION_EVENT = "resto:connection";

/** Enregistre le service worker et rejoue les commandes mises en attente. */
export function OfflineBootstrap() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* PWA non disponible : l'application reste utilisable en ligne */
      });
    }

    const publish = (online: boolean) => {
      window.dispatchEvent(
        new CustomEvent(CONNECTION_EVENT, { detail: { online } })
      );
    };

    const onOnline = () => {
      publish(true);
      void flushQueue().then(() => publish(true));
    };
    const onOffline = () => publish(false);

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    publish(navigator.onLine);
    void flushQueue();

    // Le service worker peut aussi prévenir du retour du réseau.
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "REPLAY_QUEUE") {
        void flushQueue().then(() => publish(navigator.onLine));
      }
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      navigator.serviceWorker?.removeEventListener("message", onMessage);
    };
  }, []);

  return null;
}

export { QUEUE_EVENT };
