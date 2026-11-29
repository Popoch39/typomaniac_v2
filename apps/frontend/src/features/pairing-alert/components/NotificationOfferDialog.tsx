import { Keycap } from "../../../shared/components/Keycap.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../../../shared/components/ui/dialog.tsx";
import { useNotificationOfferDialog } from "../hooks/useNotificationOfferDialog.ts";

/** Offers Pairing notifications before the browser's own prompt, whose refusal could not be undone. */
export function NotificationOfferDialog() {
  const { isOpen, allow, notNow, changeOpen } = useNotificationOfferDialog();

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogContent
        showCloseButton={false}
        className="gap-5 rounded-3xl border-3 border-key-outline bg-surface-card p-7 text-base text-ink ring-0 sm:max-w-lg"
      >
        <DialogTitle className="type-card-title text-action">Never miss a Pairing</DialogTitle>
        <DialogDescription className="text-ink-muted">
          Allow notifications and Typomaniac tells you the moment an Opponent is found, even while
          this tab is in the background. You only have a few seconds to accept.
        </DialogDescription>
        <div className="flex flex-wrap justify-end gap-2.5 pb-1.5">
          <Keycap size="sm" onClick={notNow}>
            Not now
          </Keycap>
          <Keycap size="sm" variant="action" onClick={allow}>
            Allow notifications
          </Keycap>
        </div>
      </DialogContent>
    </Dialog>
  );
}
