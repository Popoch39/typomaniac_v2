export type PairingAlertPreference = {
  /** Whether a Pairing plays its sound. */
  readonly sound: boolean;
  /** Whether a Pairing shows a browser notification while its tab is hidden. */
  readonly notification: boolean;
};

export const DEFAULT_PAIRING_ALERT_PREFERENCE: PairingAlertPreference = {
  sound: true,
  notification: true,
};

/**
 * A preference saved on the device, read back value by value: one it cannot read gives way to its
 * default, so a Pairing is never silenced by a value the Player did not choose.
 */
export function readPairingAlertPreference(saved: unknown): PairingAlertPreference {
  if (typeof saved !== "object" || saved === null) return DEFAULT_PAIRING_ALERT_PREFERENCE;
  const sound = "sound" in saved ? saved.sound : undefined;
  const notification = "notification" in saved ? saved.notification : undefined;
  return {
    sound: typeof sound === "boolean" ? sound : DEFAULT_PAIRING_ALERT_PREFERENCE.sound,
    notification:
      typeof notification === "boolean"
        ? notification
        : DEFAULT_PAIRING_ALERT_PREFERENCE.notification,
  };
}
