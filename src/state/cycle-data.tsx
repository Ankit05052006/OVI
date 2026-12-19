import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { BackupPayload } from '@/lib/backup-format';
import * as store from '@/lib/cycle-store';
import {
  endPeriod as endPeriodIn,
  removeCycle as removeCycleIn,
  startPeriod as startPeriodIn,
  ENTRY_LIMITS,
  type CycleRecord,
  type DayEntry,
} from '@/lib/cycles';

type NewEntry = Omit<DayEntry, 'updatedAt'>;

type CycleDataContextValue = {
  cycles: CycleRecord[];
  entries: Record<string, DayEntry>;
  hydrated: boolean;
  error: boolean;
  startPeriod: (dateISO: string) => Promise<void>;
  endPeriod: (dateISO: string) => Promise<void>;
  removeCycle: (id: string) => Promise<void>;
  saveEntry: (entry: NewEntry) => Promise<void>;
  replaceAll: (payload: Pick<BackupPayload, 'cycles' | 'entries'>) => Promise<void>;
};

const CycleDataContext = createContext<CycleDataContextValue | null>(null);

function toEntryMap(entries: DayEntry[]): Record<string, DayEntry> {
  const map: Record<string, DayEntry> = {};
  for (const entry of entries) map[entry.date] = entry;
  return map;
}

export function CycleDataProvider({ children }: { children: ReactNode }) {
  const [cycles, setCycles] = useState<CycleRecord[]>([]);
  const [entries, setEntries] = useState<Record<string, DayEntry>>({});
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    const [storedCycles, storedEntries] = await Promise.all([store.getAllCycles(), store.getAllEntries()]);
    setCycles(storedCycles);
    setEntries(toEntryMap(storedEntries));
  }, []);

  useEffect(() => {
    let alive = true;
    Promise.all([store.getAllCycles(), store.getAllEntries()])
      .then(([storedCycles, storedEntries]) => {
        if (!alive) return;
        setCycles(storedCycles);
        setEntries(toEntryMap(storedEntries));
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setHydrated(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  /** Saves only the cycles that changed or disappeared, then reloads from the store. */
  const applyCycles = useCallback(
    async (next: CycleRecord[]) => {
      try {
        const nextIds = new Set(next.map((cycle) => cycle.id));
        for (const old of cycles) {
          if (!nextIds.has(old.id)) await store.deleteCycle(old.id);
        }
        for (const cycle of next) {
          const previous = cycles.find((item) => item.id === cycle.id);
          if (!previous || previous.startDate !== cycle.startDate || previous.endDate !== cycle.endDate) {
            await store.putCycle(cycle);
          }
        }
        await reload();
      } catch {
        setError(true);
      }
    },
    [cycles, reload],
  );

  const startPeriod = useCallback(
    (dateISO: string) => applyCycles(startPeriodIn(cycles, dateISO)),
    [applyCycles, cycles],
  );

  const endPeriod = useCallback(
    (dateISO: string) => applyCycles(endPeriodIn(cycles, dateISO)),
    [applyCycles, cycles],
  );

  const removeCycle = useCallback(
    async (id: string) => {
      try {
        await store.deleteCycle(id);
        await reload();
      } catch {
        setError(true);
      }
    },
    [reload],
  );

  const saveEntry = useCallback(
    async (entry: NewEntry) => {
      try {
        await store.putEntry({
          ...entry,
          note: entry.note.slice(0, ENTRY_LIMITS.noteMax),
          updatedAt: new Date().toISOString(),
        });
        await reload();
      } catch {
        setError(true);
      }
    },
    [reload],
  );

  const replaceAll = useCallback(
    async (payload: Pick<BackupPayload, 'cycles' | 'entries'>) => {
      await store.replaceAllData({ cycles: payload.cycles, entries: payload.entries });
      await reload();
      setError(false);
    },
    [reload],
  );

  const value = useMemo<CycleDataContextValue>(
    () => ({
      cycles,
      entries,
      hydrated,
      error,
      startPeriod,
      endPeriod,
      removeCycle,
      saveEntry,
      replaceAll,
    }),
    [cycles, entries, hydrated, error, startPeriod, endPeriod, removeCycle, saveEntry, replaceAll],
  );

  return <CycleDataContext.Provider value={value}>{children}</CycleDataContext.Provider>;
}

export function useCycleData(): CycleDataContextValue {
  const ctx = useContext(CycleDataContext);
  if (!ctx) throw new Error('useCycleData must be used inside CycleDataProvider');
  return ctx;
}
