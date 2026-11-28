import { useEffect, useState, type ReactNode } from "react";
import { Flame, Map, ShoppingBag, Swords, UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx";
import { Button } from "@/components/ui/button.tsx";
import { unlockAudio } from "@/game/audio.ts";
import { onToast } from "@/game/toast.ts";
import { daysUntilExam, todayISO } from "@/game/logic.ts";
import { useGame } from "@/game/store.tsx";
import { levelById } from "@/game/content.ts";
import type { ResultView, Skill } from "@/game/types.ts";
import { DuelScreen } from "@/screens/DuelScreen.tsx";
import { ListeningScreen } from "@/screens/ListeningScreen.tsx";
import { MapScreen } from "@/screens/MapScreen.tsx";
import { QuestScreen } from "@/screens/QuestScreen.tsx";
import { ReadingScreen } from "@/screens/ReadingScreen.tsx";
import { RegionScreen } from "@/screens/RegionScreen.tsx";
import { ResultsScreen } from "@/screens/ResultsScreen.tsx";
import { ShopScreen } from "@/screens/ShopScreen.tsx";
import { SpeakingScreen } from "@/screens/SpeakingScreen.tsx";
import { WritingScreen } from "@/screens/WritingScreen.tsx";
import { YouScreen } from "@/screens/YouScreen.tsx";

type Route =
  | { name: "map" }
  | { name: "region"; skill: Skill }
  | { name: "play"; levelId: string }
  | { name: "results"; result: ResultView }
  | { name: "shop" }
  | { name: "quests" }
  | { name: "duel" }
  | { name: "you" };

export default function App() {
  const game = useGame();
  const [route, setRoute] = useState<Route>({ name: "map" });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const days = daysUntilExam(todayISO());

  useEffect(() => onToast((message) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage((current) => current === message ? null : current), 2800);
  }), []);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  const dock = route.name !== "play" && route.name !== "results";

  return (
    <div className="shell">
      <main className={dock ? "stage" : "stage bare"}>
        {route.name === "map" ? <MapScreen onRegion={(skill) => setRoute({ name: "region", skill })} onQuests={() => setRoute({ name: "quests" })} /> : null}
        {route.name === "region" ? <RegionScreen skill={route.skill} onBack={() => setRoute({ name: "map" })} onPlay={(levelId) => setRoute({ name: "play", levelId })} /> : null}
        {route.name === "play" ? <Play key={route.levelId} levelId={route.levelId} onExit={() => setRoute({ name: "region", skill: levelById(route.levelId).skill })} onDone={(result) => setRoute({ name: "results", result })} /> : null}
        {route.name === "results" ? (
          <ResultsScreen
            result={route.result}
            onMap={() => setRoute({ name: "map" })}
            onAgain={() => setRoute({ name: "play", levelId: route.result.levelId })}
            onNext={(levelId) => setRoute({ name: "play", levelId })}
          />
        ) : null}
        {route.name === "shop" ? <ShopScreen /> : null}
        {route.name === "quests" ? <QuestScreen /> : null}
        {route.name === "duel" ? <DuelScreen /> : null}
        {route.name === "you" ? <YouScreen /> : null}
      </main>
      {dock ? (
        <nav className="dock">
          <DockButton label="Map" active={route.name === "map" || route.name === "region"} onClick={() => setRoute({ name: "map" })}><Map size={18} /></DockButton>
          <DockButton label="Quests" active={route.name === "quests"} onClick={() => setRoute({ name: "quests" })}><Flame size={18} /></DockButton>
          <DockButton label="Shop" active={route.name === "shop"} onClick={() => setRoute({ name: "shop" })}><ShoppingBag size={18} /></DockButton>
          <DockButton label="Duel" active={route.name === "duel"} onClick={() => setRoute({ name: "duel" })}><Swords size={18} /></DockButton>
          <DockButton label="You" active={route.name === "you"} onClick={() => setRoute({ name: "you" })}><UserRound size={18} /></DockButton>
        </nav>
      ) : null}
      {toastMessage ? <div className="toast" role="status">{toastMessage}</div> : null}
      <Dialog open={!game.save.welcomed} onOpenChange={(open) => { if (!open) game.welcome(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>The map is yours, Sohag.</DialogTitle>
            <DialogDescription>
              {days > 0 ? `${days} days until 11 December 2026.` : "11 December 2026 is the date on the card."} Academic module. Target band 7.0. Nowrin left 40 coins on the table. Four regions. Short trails. The examiner brought tea.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" className="h-11" onClick={() => game.welcome()}>Step onto the map</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DockButton({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={active ? "dock-btn on" : "dock-btn"} onClick={onClick}>
      {children}
      <span>{label}</span>
    </button>
  );
}

function Play({ levelId, onExit, onDone }: { levelId: string; onExit: () => void; onDone: (result: ResultView) => void }) {
  const level = levelById(levelId);
  if (level.kind === "speaking") return <SpeakingScreen level={level} onExit={onExit} onDone={onDone} />;
  if (level.kind === "listening") return <ListeningScreen level={level} onExit={onExit} onDone={onDone} />;
  if (level.kind === "reading") return <ReadingScreen level={level} onExit={onExit} onDone={onDone} />;
  return <WritingScreen level={level} onExit={onExit} onDone={onDone} />;
}
