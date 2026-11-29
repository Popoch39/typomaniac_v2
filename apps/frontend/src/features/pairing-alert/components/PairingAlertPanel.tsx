import { Panel } from "../../../shared/components/Panel.tsx";
import { usePairingAlertSettings } from "../hooks/usePairingAlertSettings.ts";
import { PairingAlertToggle } from "./PairingAlertToggle.tsx";

// The line under the notification toggle keeps its height, so blocking it moves nothing.
export function PairingAlertPanel() {
  const settings = usePairingAlertSettings();

  return (
    <Panel title="Pairing alert" className="max-w-md">
      <PairingAlertToggle
        label="Pairing sound"
        isOn={settings.sound}
        onChoose={settings.chooseSound}
      />
      <div className="flex flex-col gap-2">
        <PairingAlertToggle
          label="Pairing notification"
          isOn={settings.notification}
          onChoose={settings.chooseNotification}
          disabled={settings.isNotificationBlocked}
        />
        <p role="status" className="m-0 min-h-lh text-ink-muted">
          {settings.isNotificationBlocked ? settings.blockedReason : ""}
        </p>
      </div>
    </Panel>
  );
}
