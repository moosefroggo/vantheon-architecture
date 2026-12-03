import { ChampionWorkspace } from "@/features/workspace/champion-workspace"

// The workspace lives in the layout so the sidebar and Atlas rail stay mounted
// while navigating between strategies, paper and live views.
export default function ChampionLayout() {
  return <ChampionWorkspace />
}
