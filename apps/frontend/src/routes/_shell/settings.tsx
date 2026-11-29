import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "../../features/key-sound/components/SettingsPage.tsx";

export const Route = createFileRoute("/_shell/settings")({
  component: SettingsPage,
});
