import {
  ClickButton,
  ScorePanel,
  StatisticsPanel,
  TopBar,
  UpgradesPanel,
} from "./components";
import { useGameEngine } from "./hooks/useGameEngine";

export default function App() {
  const {
    state,
    metrics,
    floatingTexts,
    pulse,
    handleMainClick,
    buyClickPower,
    buyAutoClicker,
    handlePrestige,
    toggleMute,
    resetGame,
  } = useGameEngine();

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_25%_20%,#241347_0%,#110924_48%,#090514_100%)] text-slate-100 flex flex-col">
      <TopBar muted={state.muted} onToggleMute={toggleMute} onReset={resetGame} />

      <main className="mx-auto w-full max-w-6xl flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 items-start">
        <section className="lg:col-span-8 flex flex-col items-center gap-10">
          <ScorePanel state={state} metrics={metrics} />
          <ClickButton
            pulse={pulse}
            floatingTexts={floatingTexts}
            onClick={handleMainClick}
          />
        </section>

        <aside className="lg:col-span-4 flex flex-col gap-6 w-full">
          <UpgradesPanel
            state={state}
            metrics={metrics}
            onBuyClickPower={buyClickPower}
            onBuyAutoClicker={buyAutoClicker}
            onPrestige={handlePrestige}
          />
          <StatisticsPanel state={state} metrics={metrics} />
        </aside>
      </main>
    </div>
  );
}