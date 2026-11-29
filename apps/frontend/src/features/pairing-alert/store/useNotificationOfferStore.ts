import { create } from "zustand";

type NotificationOfferState = {
  /** Whether the offer to turn notifications on is on screen. */
  readonly isOpen: boolean;
  readonly open: () => void;
  readonly close: () => void;
};

/** The offer, shown before the browser's own prompt, to turn Pairing notifications on. */
export const useNotificationOfferStore = create<NotificationOfferState>()((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
