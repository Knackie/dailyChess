// Persistance locale du résultat du jour (pas de backend : tout vit dans le navigateur).

export interface DailyResult {
  dayKey: string;
  puzzleNumber: number;
  timeMs: number;
  attempts: number;
}

const STORAGE_PREFIX = "echec-du-jour:result:";

export function loadResult(dayKey: string): DailyResult | null {
  const raw = localStorage.getItem(STORAGE_PREFIX + dayKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DailyResult;
  } catch {
    return null;
  }
}

export function saveResult(result: DailyResult): void {
  localStorage.setItem(STORAGE_PREFIX + result.dayKey, JSON.stringify(result));
}

export interface InProgressState {
  dayKey: string;
  startedAtEpochMs: number;
  penaltyMs: number;
  attempts: number;
}

const PROGRESS_PREFIX = "echec-du-jour:progress:";

/**
 * État d'une partie en cours (pas encore résolue), pour empêcher de tricher
 * en rechargeant la page : sans cette persistance, le chrono (basé sur
 * performance.now()) repartait de zéro à chaque rafraîchissement, ce qui
 * permettait de réfléchir tranquillement puis de recharger juste avant de
 * jouer le coup gagnant pour obtenir un temps artificiellement bas.
 * startedAtEpochMs utilise Date.now() (horodatage "mural", pas un temps
 * monotone) précisément parce qu'il doit rester valable après un rechargement.
 */
export function loadProgress(dayKey: string): InProgressState | null {
  const raw = localStorage.getItem(PROGRESS_PREFIX + dayKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as InProgressState;
  } catch {
    return null;
  }
}

export function saveProgress(state: InProgressState): void {
  localStorage.setItem(PROGRESS_PREFIX + state.dayKey, JSON.stringify(state));
}

export function clearProgress(dayKey: string): void {
  localStorage.removeItem(PROGRESS_PREFIX + dayKey);
}

const PSEUDO_KEY = "echec-du-jour:pseudo";

export function loadPseudo(): string | null {
  return localStorage.getItem(PSEUDO_KEY);
}

export function savePseudo(pseudo: string): void {
  localStorage.setItem(PSEUDO_KEY, pseudo);
}

const DEVICE_TOKEN_KEY = "echec-du-jour:device-token";

/**
 * Jeton anonyme propre à cet appareil/navigateur, généré une seule fois et
 * conservé dans localStorage. Il sert à "réclamer" un pseudo auprès du
 * backend (voir api.ts: claimPseudo) pour empêcher qu'un autre visiteur
 * tapant le même pseudo puisse écraser son score.
 */
export function getOrCreateDeviceToken(): string {
  let token = localStorage.getItem(DEVICE_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    localStorage.setItem(DEVICE_TOKEN_KEY, token);
  }
  return token;
}
