import { useState } from "react";
import { Avatar } from "@/components/Avatar.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import { daysUntilExam, displayBand, levelProgress, todayISO } from "@/game/logic.ts";
import { useGame } from "@/game/store.tsx";
import { DEFAULT_MODEL, EXAM_LABEL, TARGET_BAND } from "@/game/types.ts";
import { toast } from "@/game/toast.ts";

export function YouScreen() {
  const game = useGame();
  const { save } = game;
  const progress = levelProgress(save.xp);
  const [keyDraft, setKeyDraft] = useState(game.apiKey);
  const [model, setModel] = useState(save.settings.model);
  const [resetOpen, setResetOpen] = useState(false);
  const days = daysUntilExam(todayISO());

  return (
    <div className="page">
      <div className="row-between">
        <Avatar equipped={save.equipped} size={84} />
        <div>
          <p className="kicker">Player</p>
          <h1>Sohag</h1>
          <p className="fine">Level {progress.level} · {save.stats.levelsCleared} trails cleared</p>
        </div>
      </div>
      <article className="paper">
        <p className="kicker">{EXAM_LABEL}</p>
        <p>{days > 0 ? `${days} days left.` : "The date has passed."} Target band {TARGET_BAND.toFixed(1)}. Meters now: Speaking {displayBand(save.bands.speaking)}, Listening {displayBand(save.bands.listening)}, Reading {displayBand(save.bands.reading)}, Writing {displayBand(save.bands.writing)}.</p>
      </article>

      <section className="settings">
        <div className="row-between">
          <Label htmlFor="bangla">Bengali explanations</Label>
          <Switch id="bangla" checked={save.settings.bangla} onCheckedChange={(checked) => game.setBangla(checked)} />
        </div>
        <div className="row-between">
          <Label htmlFor="sound">Sound</Label>
          <Switch id="sound" checked={save.settings.sound} onCheckedChange={(checked) => game.setSound(checked)} />
        </div>
      </section>

      <section className="stack">
        <h2>Claude</h2>
        <p className="fine">Paste your own Anthropic API key. It stays in this browser and is sent only to api.anthropic.com, with the anthropic-dangerous-direct-browser-access header. Set a spend limit in the Anthropic console. The offline bank works with no key.</p>
        <Label htmlFor="key">API key</Label>
        <Input id="key" type="password" autoComplete="off" value={keyDraft} onChange={(event) => setKeyDraft(event.target.value)} placeholder="sk-ant-..." className="h-11 text-base" />
        <Label htmlFor="model">Model</Label>
        <Input id="model" value={model} onChange={(event) => setModel(event.target.value)} className="h-11 text-base" />
        <Button type="button" className="h-11" onClick={() => { game.setApiKey(keyDraft); game.setModel(model); toast("Saved on this phone."); }}>Save key and model</Button>
        <button type="button" className="texty" onClick={() => { setModel(DEFAULT_MODEL); game.setModel(DEFAULT_MODEL); }}>Use {DEFAULT_MODEL}</button>
      </section>

      <section className="stack">
        <h2>Progress</h2>
        <Button type="button" variant="outline" className="h-11" onClick={game.exportSave}>Export JSON</Button>
        <Label htmlFor="import">Import a save</Label>
        <Input id="import" type="file" accept="application/json" className="h-11" onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void game.importSave(file).catch(() => toast("Could not read that file."));
          event.target.value = "";
        }} />
        <Button type="button" variant="destructive" className="h-11" onClick={() => setResetOpen(true)}>Reset progress</Button>
      </section>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset the map?</DialogTitle>
            <DialogDescription>Stars, coins, streak and badges go. The API key stays on this phone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="destructive" onClick={() => { game.reset(); setResetOpen(false); }}>Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
