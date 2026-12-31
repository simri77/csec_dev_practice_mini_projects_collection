import { formatCompact, PRESTIGE_THRESHOLD } from "../hooks/useGameEngine";
import type { GameMetrics, GameState } from "../types";
import { UpgradeCard } from "./UpgradeCard";

interface UpgradesPanelProps {
  state: GameState;
  metrics: GameMetrics;
  onBuyClickPower: () => void;
  onBuyAutoClicker: () => void;
  onPrestige: () => void;
}

export function UpgradesPanel({
  state,
  metrics,
  onBuyClickPower,
  onBuyAutoClicker,
  onPrestige,
}: UpgradesPanelProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#170e2e]/85 p-5 backdrop-blur-md">
      <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2 mb-4">
        <span className="text-purple-400">↗</span>
        Upgrades
      </h2>

      <div className="flex flex-col gap-3">
        <UpgradeCard
          icon="◎"
          title="Click Power"
          badge={`Lv.${state.clickPowerLevel}`}
          description={`+${metrics.baseClickPower} per click (currently: ${formatCompact(metrics.clickValue)})`}
          costText={`Cost: ${formatCompact(metrics.clickPowerCost)}`}
          disabled={state.score < metrics.clickPowerCost}
          onClick={onBuyClickPower}
        />

        <UpgradeCard
          icon="✳"
          title="Auto Clicker"
          badge={`×${state.autoClickers}`}
          description="+1/s per auto clicker"
          costText={`Cost: ${formatCompact(metrics.autoClickerCost)}`}
          disabled={state.score < metrics.autoClickerCost}
          onClick={onBuyAutoClicker}
        />

        <button
          type="button"
          onClick={onPrestige}
          disabled={!metrics.canPrestige}
          className={`w-full text-left rounded-xl border p-4 transition ${
            metrics.canPrestige
              ? "border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 cursor-pointer"
              : "border-white/10 bg-white/[0.03] opacity-75 cursor-not-allowed"
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <span className="text-amber-300">♛</span>
            <span>Prestige</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {metrics.canPrestige
              ? "Ascend now for +0.5× permanent multiplier"
              : `Reach ${formatCompact(PRESTIGE_THRESHOLD)} total clicks to prestige`}
          </p>
        </button>
      </div>
    </div>
  );
}