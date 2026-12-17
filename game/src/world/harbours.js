// Harbour names and tide stages: the 48 nights x 8 tides = 384 level names.
import { CAMPAIGN } from '../config.js';

export const HARBOURS = [
  'Kettle Quay', 'Saltmarsh Point', 'Bellwether Row', 'Morrow Dock', 'Gullwrist Pier', 'Cinder Cove',
  'Pallid Shoal', 'Tidewell Steps', 'Mackerel Yard', 'Lanternreach', 'Harrow Slip', 'Veil Harbour',
  'Otterkin Wharf', 'Copper Groyne', 'Duskwater Landing', 'Weir of Wicks', 'Plumstone Quay', 'Lament Landing',
  'Herring Gate', 'Sable Pier', 'Mistfold Dock', 'Quillon Quay', 'Rosin Wharf', 'Thimble Cove',
  'Nettle Slip', "Widow's Reach", 'Barometer Row', 'Cormorant Steps', 'Juniper Jetty', 'Ironlung Quay',
  'Marrow Bay', 'Sedgewater', 'Hollyhock Pier', 'Pike and Pylon', 'Glassmoor Dock', 'Tallow Quay',
  'Vesper Wharf', 'Rillstone Landing', 'Oarlock Row', 'Fennel Fleet', 'Gloaming Groyne', 'Halyard Steps',
  'Inkwell Pier', 'Jackdaw Jetty', 'Keelwater', 'Lupin Landing', 'Mothslip', 'Nightjar Quay',
];

export const TIDES = [
  'low slack', 'flood begins', 'half flood', 'high slack', 'ebb begins', 'half ebb', 'gate strain', 'spring tide',
];

export function levelIndex(night, tide) {
  return night * CAMPAIGN.tides + tide;
}

export function levelName(night, tide) {
  return `${HARBOURS[night % HARBOURS.length]} · ${TIDES[tide % TIDES.length]}`;
}

export function nightOf(index) {
  return Math.floor(index / CAMPAIGN.tides);
}

export function tideOf(index) {
  return index % CAMPAIGN.tides;
}
