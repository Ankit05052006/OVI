import type { DayEntry } from './cycles';
import { addDays, fromISODate, toISODate } from './dates';

// Share a signal, not the data. A trusted person gets one sentence.
// No cycle dates, symptoms, energy scores or notes are ever in the message.

export type SignalId = 'rest' | 'bright' | 'steady';
export const SIGNAL_IDS: readonly SignalId[] = ['rest', 'bright', 'steady'];

export const SIGNAL_KEY = 'ovisphere.signals.v1';
export const SIGNAL_DAYS = 3;
const MAX_GRANTS = 50;

export type SignalGrant = {
  id: string;
  recipient: string;
  signal: SignalId;
  createdOn: string;
  expiresOn: string;
  revoked: boolean;
};

/** Uses the latest check-in only: two numbers, never the note. */
export function signalFor(entry: DayEntry | null): SignalId {
  if (!entry) return 'steady';
  if (entry.energy <= 1) return 'rest';
  if (entry.energy >= 3 && entry.mood >= 3) return 'bright';
  return 'steady';
}

export function makeGrant(recipient: string, signal: SignalId, todayISO: string, id: string): SignalGrant {
  return {
    id,
    recipient: recipient.trim().slice(0, 60),
    signal,
    createdOn: todayISO,
    expiresOn: toISODate(addDays(fromISODate(todayISO), SIGNAL_DAYS)),
    revoked: false,
  };
}

/** A grant works from its creation day up to, but not including, its expiry day. */
export function grantIsActive(grant: SignalGrant, todayISO: string): boolean {
  return !grant.revoked && todayISO >= grant.createdOn && todayISO < grant.expiresOn;
}

export function activeGrants(grants: SignalGrant[], todayISO: string): SignalGrant[] {
  return grants.filter((grant) => grantIsActive(grant, todayISO));
}

export function revokeGrant(grants: SignalGrant[], id: string): SignalGrant[] {
  return grants.map((grant) => (grant.id === id ? { ...grant, revoked: true } : grant));
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseGrants(raw: string | null): SignalGrant[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const grants: SignalGrant[] = [];
  for (const item of data) {
    if (!item || typeof item !== 'object') continue;
    const g = item as Record<string, unknown>;
    if (typeof g.id !== 'string' || g.id.length === 0) continue;
    if (typeof g.recipient !== 'string' || g.recipient.trim().length === 0) continue;
    if (!SIGNAL_IDS.includes(g.signal as SignalId)) continue;
    if (typeof g.createdOn !== 'string' || !ISO_DATE.test(g.createdOn)) continue;
    if (typeof g.expiresOn !== 'string' || !ISO_DATE.test(g.expiresOn)) continue;
    if (g.expiresOn <= g.createdOn) continue;
    grants.push({
      id: g.id.slice(0, 60),
      recipient: g.recipient.trim().slice(0, 60),
      signal: g.signal as SignalId,
      createdOn: g.createdOn,
      expiresOn: g.expiresOn,
      revoked: g.revoked === true,
    });
    if (grants.length >= MAX_GRANTS) break;
  }
  return grants;
}
