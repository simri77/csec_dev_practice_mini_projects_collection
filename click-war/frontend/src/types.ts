export interface UserProfile {
  id: string;
  username: string;
  email: string;
  provider?: "local" | "google";
}

export interface AuthResponse {
  user: UserProfile;
  token?: string;
}

export interface GameState {
  score: number;
  totalClicks: number;
  lifetimeClicks: number;
  highScore: number;
  clickPowerLevel: number;
  autoClickers: number;
  prestigeLevel: number;
  muted: boolean;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  value: string;
}

export interface GameMetrics {
  multiplier: number;
  baseClickPower: number;
  clickValue: number;
  perSecond: number;
  clickPowerCost: number;
  autoClickerCost: number;
  canPrestige: boolean;
  journeyLabel: string;
}