import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { meQueryOptions } from "./features/auth/api/meQueryOptions.ts";
import { setChallengeDuelNavigation } from "./features/challenge/store/useChallengeStore.ts";
import { playKeySounds } from "./features/key-sound/audio/playKeySounds.ts";
import { followSignedInPlayer } from "./features/online/session/followSignedInPlayer.ts";
import { alertPairings } from "./features/pairing-alert/browser/alertPairings.ts";
import { setQueueDuelNavigation } from "./features/queue/store/useQueueStore.ts";
import "./index.css";
import { router } from "./router.ts";
import { queryClient } from "./shared/api/queryClient.ts";
import { waitForFonts } from "./shared/lib/waitForFonts.ts";

followSignedInPlayer();
playKeySounds();
alertPairings();
const goToDuel = (duelId: string) =>
  void router.navigate({ to: "/duel/$duelId", params: { duelId } });
setChallengeDuelNavigation(goToDuel);
setQueueDuelNavigation(goToDuel);

// The matched routes' code downloads while the fonts load, rather than once the first render asks for it.
const [matchedRoutes] = router.getMatchedRoutes(router.state.location.pathname);
for (const route of matchedRoutes) void router.loadRouteChunk(route);
// Who is visiting shapes every page (the sidebar's foot, the Leaderboard's skeleton): asked while the
// fonts load, they are known by the first render, rather than resizing a skeleton already on screen.
void queryClient.prefetchQuery(meQueryOptions());
await waitForFonts();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
