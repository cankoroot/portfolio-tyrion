export const MASCOTS_CONTROL_EVENT = 'cankoroot:mascots-control';
export const MASCOTS_MUTE_STORAGE_KEY = 'cankoroot:mascots-muted';

export type MascotsControlAction = 'summon' | 'on' | 'off';

export function dispatchMascotsControl(action: MascotsControlAction): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<MascotsControlAction>(MASCOTS_CONTROL_EVENT, {
        detail: action,
      })
    );
  }
}
