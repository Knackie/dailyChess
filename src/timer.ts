/**
 * Chronomètre basé sur Date.now() (horodatage mural), pas performance.now().
 * C'est volontaire : performance.now() redémarre à 0 à chaque chargement de
 * page, donc inutilisable pour reprendre un chrono après un rafraîchissement
 * (voir storage.ts: InProgressState). Date.now() reste valable d'une page à
 * l'autre, au prix d'être sensible à un changement d'horloge système —
 * compromis acceptable, cohérent avec le reste du jeu qui dépend déjà de la
 * date locale de l'appareil.
 */
export class Timer {
  private startedAt: number | null = null;
  private stoppedAt: number | null = null;
  private penaltyMs = 0;
  private onTick: (elapsedMs: number) => void;
  private rafId: number | null = null;

  constructor(onTick: (elapsedMs: number) => void) {
    this.onTick = onTick;
  }

  /**
   * Démarre le chronomètre. `startedAtEpochMs` et `initialPenaltyMs` permettent
   * de reprendre une partie déjà commencée (après un rechargement de page) au
   * lieu de repartir de zéro.
   */
  start(startedAtEpochMs: number = Date.now(), initialPenaltyMs = 0): void {
    this.startedAt = startedAtEpochMs;
    this.penaltyMs = initialPenaltyMs;
    this.tick();
  }

  private tick = (): void => {
    if (this.startedAt === null || this.stoppedAt !== null) return;
    this.onTick(Date.now() - this.startedAt + this.penaltyMs);
    this.rafId = requestAnimationFrame(this.tick);
  };

  addPenalty(ms: number): void {
    this.penaltyMs += ms;
  }

  stop(): number {
    if (this.startedAt === null) return 0;
    this.stoppedAt = Date.now();
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    return this.stoppedAt - this.startedAt + this.penaltyMs;
  }
}

export function formatMs(ms: number): string {
  return (ms / 1000).toFixed(2) + "s";
}
