import { Avatar } from "@/components/Avatar.tsx";
import { Button } from "@/components/ui/button.tsx";
import { SHOP } from "@/game/logic.ts";
import { useGame } from "@/game/store.tsx";

export function ShopScreen() {
  const { save, buy } = useGame();
  return (
    <div className="page">
      <p className="kicker">The stall</p>
      <h1>Spend it</h1>
      <div className="row-between">
        <Avatar equipped={save.equipped} />
        <p className="lede">{save.coins} coins. Freezes held: {save.streakFreezes}/2.</p>
      </div>
      <div className="shop-grid">
        {SHOP.map((item) => {
          const owned = item.slot === "freeze" ? false : save.owned.includes(item.id);
          const equipped = item.slot === "theme" ? save.theme === item.theme : item.slot === "hat" || item.slot === "glasses" || item.slot === "scarf" || item.slot === "pen" ? save.equipped[item.slot] === item.id : false;
          return (
            <article key={item.id} className="shop-card">
              <h2>{item.name}</h2>
              <p>{item.blurb}</p>
              <Button type="button" className="h-11" variant={equipped ? "secondary" : "default"} onClick={() => buy(item)}>
                {item.slot === "freeze" ? `${item.cost} coins` : equipped ? "Wearing" : owned ? "Wear" : item.cost === 0 ? "Wear" : `${item.cost} coins`}
              </Button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
