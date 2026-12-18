import { useMemo } from 'react';
import { useCheckInsStore, useHydrateCheckInsStore, useCurrentCheckInPeriod } from '../../stores/useCheckInsStore';
import { getLocalDateKey } from '../../utils/checkInDate';
import type { CheckinDomain } from '../contracts/checkin';

const retiredEntries: CheckinDomain['checkIns'] = [];
const ignoreLegacyWrite: CheckinDomain['addCheckIn'] = () => {};

// Keep the stored legacy records intact, but never read them into active features.
// Near-miss logging is separate and remains available.
export function useCheckin(): CheckinDomain {
  useHydrateCheckInsStore();
  const nearMissEvents = useCheckInsStore.use.nearMissEvents();
  const logNearMiss = useCheckInsStore.use.logNearMiss();
  const period = useCurrentCheckInPeriod();
  return useMemo(() => ({
    checkIns: retiredEntries,
    nearMissEvents,
    addCheckIn: ignoreLegacyWrite,
    logNearMiss,
    todayKey: getLocalDateKey(),
    todayCheckIns: retiredEntries,
    todayCheckIn: null,
    morningCheckIn: null,
    currentCheckInPeriod: period,
    currentPeriodCheckIn: null,
  }), [nearMissEvents, logNearMiss, period]);
}
