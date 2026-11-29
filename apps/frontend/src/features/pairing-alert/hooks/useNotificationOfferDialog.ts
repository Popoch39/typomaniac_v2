import { askNotificationAccess } from "../browser/pairingNotification.ts";
import { useNotificationOfferStore } from "../store/useNotificationOfferStore.ts";
import { usePairingAlertStore } from "../store/usePairingAlertStore.ts";

export function useNotificationOfferDialog() {
  const isOpen = useNotificationOfferStore((s) => s.isOpen);
  const close = useNotificationOfferStore((s) => s.close);
  const declineNotificationOffer = usePairingAlertStore((s) => s.declineNotificationOffer);

  // The browser asks only from the click itself: its prompt must open within this handler.
  const allow = () => {
    close();
    void askNotificationAccess();
  };

  const notNow = () => {
    close();
    declineNotificationOffer(Date.now());
  };

  // Escape and a click outside are the Player's own "Not now"; a Pairing that takes the offer down
  // goes through the store instead, and leaves it to be offered at the next entry.
  const changeOpen = (open: boolean) => {
    if (!open) notNow();
  };

  return { isOpen, allow, notNow, changeOpen };
}
