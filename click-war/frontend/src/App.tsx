import { useState } from "react";
import {
  AuthModal,
  ClickButton,
  ScorePanel,
  StatisticsPanel,
  TopBar,
  UpgradesPanel,
} from "./components";
import { useAuth } from "./hooks/useAuth";
import { useGameEngine } from "./hooks/useGameEngine";

export default function App() {
  const { user, login, signUp, loginWithGoogle, logout } = useAuth();
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "login" | "signin";
  }>({ open: false, mode: "login" });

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
  } = useGameEngine(user?.id);

  return (
    <div className="min-h-dvh w-screen max-w-none overflow-x-hidden bg-cosmic-radial text-slate-100 flex flex-col">
      <TopBar
        user={user}
        muted={state.muted}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        onLogout={logout}
        onToggleMute={toggleMute}
        onReset={resetGame}
      />

      <main className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 p-4 sm:p-6 items-start">
        <section className="lg:col-span-8 flex flex-col items-center justify-between gap-8 h-full">
          <ScorePanel state={state} metrics={metrics} />
          <ClickButton
            pulse={pulse}
            floatingTexts={floatingTexts}
            onClick={handleMainClick}
          />
        </section>

        <aside className="lg:col-span-4 flex flex-col gap-5 w-full">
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

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onLogin={login}
        onSignUp={signUp}
        onGoogleAuth={loginWithGoogle}
      />
    </div>
  );
}