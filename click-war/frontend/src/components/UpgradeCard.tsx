interface UpgradeCardProps {
  icon: string;
  title: string;
  badge: string;
  description: string;
  costText: string;
  disabled: boolean;
  onClick: () => void;
}

export function UpgradeCard({
  icon,
  title,
  badge,
  description,
  costText,
  disabled,
  onClick,
}: UpgradeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left rounded-xl border p-4 transition ${
        disabled
          ? "border-white/10 bg-white/[0.03] opacity-75 cursor-not-allowed"
          : "border-purple-400/40 bg-purple-500/15 hover:bg-purple-500/25 cursor-pointer"
      }`}
    >
      <div className="flex items-center justify-between text-sm font-medium text-slate-100">
        <span className="flex items-center gap-2">
          <span className="text-purple-300">{icon}</span>
          <span>{title}</span>
        </span>
        <span className="text-xs text-slate-400">{badge}</span>
      </div>
      <p className="mt-2 text-center text-xs text-slate-300/80">{description}</p>
      <div className="mt-2 text-xs font-medium text-purple-300">{costText}</div>
    </button>
  );
}