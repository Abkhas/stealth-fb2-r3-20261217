// The campaign: 48 nights, 8 tides each. The level for a slot is generated
// from its seed, so the list is arithmetic, not a hand-written table.
import { CAMPAIGN } from '../config.js';

export const NIGHTS = CAMPAIGN.nights;
export const TIDES = CAMPAIGN.tides;
export const LEVELS = NIGHTS * TIDES;
export const slotOf = (index) => ({ night: Math.floor(index / TIDES), tide: index % TIDES });
export const indexOf = (night, tide) => night * TIDES + tide;
