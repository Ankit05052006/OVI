import { useCallback, useEffect, useRef, useState } from 'react';

import { secureGetJson, secureSetJson } from '@/lib/secure-store';
import {
  advanceSet,
  createGameProgress,
  sanitizeGameProgress,
  setNumberFor,
  type GameProgress,
} from './progress';

const GAME_PROGRESS_KEY = 'ovisphere.games.progress.v1';

/**
 * Current set number for one game today. The set number is saved on the
 * phone, so leaving and opening the game again gives the next set, not a
 * repeat. A new day starts at set 0.
 */
export function useGameSet(gameId: string, todayISO: string) {
  const [setNumber, setSetNumber] = useState(0);
  const progressRef = useRef<GameProgress>(createGameProgress(todayISO));
  const touchedRef = useRef(false);

  useEffect(() => {
    let alive = true;
    touchedRef.current = false;
    progressRef.current = createGameProgress(todayISO);
    secureGetJson<unknown>(GAME_PROGRESS_KEY)
      .then((stored) => {
        if (!alive) return;
        const loaded = sanitizeGameProgress(stored, todayISO);
        if (touchedRef.current) {
          // Keep the set this game already moved to while storage loaded.
          loaded.sets[gameId] = setNumberFor(progressRef.current, gameId);
        }
        progressRef.current = loaded;
        setSetNumber(setNumberFor(loaded, gameId));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [gameId, todayISO]);

  const nextSet = useCallback(() => {
    touchedRef.current = true;
    const next = advanceSet(progressRef.current, gameId);
    progressRef.current = next;
    setSetNumber(setNumberFor(next, gameId));
    secureSetJson(GAME_PROGRESS_KEY, next).catch(() => {});
  }, [gameId]);

  return { setNumber, nextSet };
}
