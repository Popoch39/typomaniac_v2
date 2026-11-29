import { useQueueStore } from "../../queue/store/useQueueStore.ts";
import { followPairings, type PairingAlertOutput } from "../alert/followPairings.ts";
import { usePairingAlertStore } from "../store/usePairingAlertStore.ts";
import { playPairingChime, preparePairingChime } from "./pairingChime.ts";
import {
  askNotificationAccess,
  closePairingNotification,
  showPairingNotification,
} from "./pairingNotification.ts";

// Read on the first Pairing title, so that the tab gets back whatever it was named.
let ownTitle: string | null = null;

function showTitle(title: string | null) {
  if (title === null) {
    if (ownTitle !== null) document.title = ownTitle;
    return;
  }
  ownTitle ??= document.title;
  document.title = title;
}

const browserOutput: PairingAlertOutput = {
  prepare: preparePairingChime,
  askNotificationAccess: () => void askNotificationAccess(),
  chime: playPairingChime,
  notify: showPairingNotification,
  dismiss: closePairingNotification,
  showTitle,
};

// A tab behind another window is visible yet out of the Player's sight: focus is what tells.
const pageSight = {
  isSeen: () => document.visibilityState === "visible" && document.hasFocus(),
  subscribe: (listener: () => void) => {
    document.addEventListener("visibilitychange", listener);
    window.addEventListener("focus", listener);
    window.addEventListener("blur", listener);
    return () => {
      document.removeEventListener("visibilitychange", listener);
      window.removeEventListener("focus", listener);
      window.removeEventListener("blur", listener);
    };
  },
};

/** Raises the Pairing alert for every Pairing of this tab's Queue, for the whole visit. */
export function alertPairings() {
  followPairings(useQueueStore, usePairingAlertStore, browserOutput, pageSight);
}
