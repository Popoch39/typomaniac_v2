import { Page } from "../../../shared/components/Page.tsx";
import { PageHeader } from "../../../shared/components/PageHeader.tsx";
import { PairingAlertPanel } from "../../pairing-alert/components/PairingAlertPanel.tsx";
import { KeySoundPanel } from "./KeySoundPanel.tsx";

// Read from the device alone, the settings are known at the first render: no gate, nothing to wait for.
export function SettingsPage() {
  return (
    <Page>
      <PageHeader title="Settings" />
      <KeySoundPanel />
      <PairingAlertPanel />
    </Page>
  );
}
