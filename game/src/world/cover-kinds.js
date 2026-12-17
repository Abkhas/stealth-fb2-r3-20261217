// Cover kinds: what hides you, what makes noise, what blocks a sight line. Data only.
// `cover` kinds hide a player standing on them. `noisy` kinds raise clatter.
// `blocks` true means the kind also stops guard vision.
export const COVER_KINDS = [
  { id: 'crate', name: 'crate', cover: true, noisy: false, blocks: true, color: '#7a5a36', edge: '#a8804f' },
  { id: 'barrel', name: 'barrel', cover: true, noisy: false, blocks: true, color: '#6b4a2c', edge: '#96693f' },
  { id: 'netstack', name: 'net stack', cover: true, noisy: false, blocks: false, color: '#3d5148', edge: '#587a63' },
  { id: 'ropecoil', name: 'rope coil', cover: true, noisy: false, blocks: false, color: '#8a7245', edge: '#b39760' },
  { id: 'piling', name: 'piling', cover: false, noisy: false, blocks: true, color: '#4a3a2a', edge: '#6e5540' },
  { id: 'marketstall', name: 'market stall', cover: true, noisy: false, blocks: true, color: '#7c3b3b', edge: '#a95252' },
  { id: 'cart', name: 'hand cart', cover: true, noisy: false, blocks: true, color: '#5a4630', edge: '#7d6240' },
  { id: 'lanterntree', name: 'lantern tree', cover: false, noisy: false, blocks: false, color: '#3a4a34', edge: '#d8b25a' },
  { id: 'chainfence', name: 'chain fence', cover: true, noisy: false, blocks: false, color: '#4b4f55', edge: '#6d747d' },
  { id: 'boatcover', name: 'boat cover', cover: true, noisy: false, blocks: true, color: '#33505c', edge: '#4d7787' },
  { id: 'plankboard', name: 'plank board', cover: true, noisy: false, blocks: true, color: '#6d5533', edge: '#947548' },
  { id: 'sackpile', name: 'sack pile', cover: true, noisy: true, blocks: false, color: '#8a7a55', edge: '#b2a074' },
  { id: 'puddle', name: 'puddle', cover: false, noisy: true, blocks: false, color: '#28404a', edge: '#3f6674' },
  { id: 'gravel', name: 'gravel', cover: false, noisy: true, blocks: false, color: '#55524c', edge: '#7a766d' },
  { id: 'lamp', name: 'harbour lamp', cover: false, noisy: false, blocks: false, color: '#3b3b44', edge: '#ffcf6e' },
  { id: 'moored', name: 'moored boat', cover: true, noisy: false, blocks: false, color: '#2f4d58', edge: '#4a7484' },
  { id: 'fishrack', name: 'fish rack', cover: true, noisy: false, blocks: true, color: '#5c4a3c', edge: '#8a7060' },
  { id: 'cannon', name: 'cannon', cover: true, noisy: false, blocks: true, color: '#3a3a40', edge: '#565660' },
  { id: 'corkfleet', name: 'cork fleet', cover: true, noisy: false, blocks: false, color: '#9a7f4e', edge: '#c4a46a' },
  { id: 'spilewall', name: 'spile wall', cover: true, noisy: false, blocks: true, color: '#4e3f2c', edge: '#73604a' },
];

export const COVER_BY_ID = Object.fromEntries(COVER_KINDS.map((k) => [k.id, k]));

export const COVER_COUNT = COVER_KINDS.length;
