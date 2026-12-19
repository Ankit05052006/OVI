import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import {
  createDefaultGarden,
  logWaterGlass,
  recordGardenAction,
  sanitizeGarden,
  type ActionReward,
  type GardenAction,
  type GardenState,
} from '@/features/garden/garden';
import { secureGetJson, secureSetJson } from '@/lib/secure-store';

const GARDEN_KEY = 'ovisphere.garden.v1';

type GardenContextValue = {
  garden: GardenState;
  hydrated: boolean;
  addAction: (action: GardenAction, dateISO: string) => ActionReward;
  addWater: (dateISO: string) => ActionReward;
};

const GardenContext = createContext<GardenContextValue | null>(null);

export function GardenProvider({ children }: { children: ReactNode }) {
  const [garden, setGarden] = useState<GardenState>(createDefaultGarden);
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(garden);

  useEffect(() => {
    let alive = true;
    secureGetJson<unknown>(GARDEN_KEY)
      .then((stored) => {
        if (!alive) return;
        const cleaned = sanitizeGarden(stored);
        stateRef.current = cleaned;
        setGarden(cleaned);
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    secureSetJson(GARDEN_KEY, garden).catch(() => {});
  }, [garden, hydrated]);

  const applyReward = useCallback((reward: ActionReward): ActionReward => {
    if (reward.state === stateRef.current) return reward;
    stateRef.current = reward.state;
    setGarden(reward.state);
    return reward;
  }, []);

  const addAction = useCallback(
    (action: GardenAction, dateISO: string) => {
      const reward = recordGardenAction(stateRef.current, action, dateISO);
      return applyReward(reward);
    },
    [applyReward],
  );

  const addWater = useCallback(
    (dateISO: string) => {
      const reward = logWaterGlass(stateRef.current, dateISO);
      return applyReward(reward);
    },
    [applyReward],
  );

  const value = useMemo<GardenContextValue>(
    () => ({ garden, hydrated, addAction, addWater }),
    [garden, hydrated, addAction, addWater],
  );

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden(): GardenContextValue {
  const ctx = useContext(GardenContext);
  if (!ctx) throw new Error('useGarden must be used inside GardenProvider');
  return ctx;
}
