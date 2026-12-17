// The take, the toll and the grade. Every level pays a pearl value; every
// priced choice (waiting, dashes, tricks, alarm) subtracts from it.
import { TAKES, PAR } from '../config.js';

export function pearlValue(night) {
  return TAKES.base + night * TAKES.perNight + 40;
}

export function parTime(night) {
  return PAR.base + night * PAR.perNight;
}

export function gradeOf({ peakWary, seconds, par, alarmed }) {
  const calm = peakWary <= 20 && !alarmed;
  const steady = peakWary <= 55 && seconds <= par * 1.15;
  if (calm && seconds <= par) return 'S';
  if (steady) return 'A';
  if (peakWary <= 90) return 'B';
  return 'C';
}

export function netTake(pearl, toll) {
  return Math.max(0, pearl - toll);
}

export function medalRows(grade) {
  const rows = [
    { id: 'unseen', name: 'unseen exit', got: grade === 'S' || grade === 'A' },
    { id: 'par', name: 'under par', got: grade === 'S' || grade === 'A' || grade === 'B' },
    { id: 'quiet', name: 'never hunted', got: grade === 'S' },
  ];
  return rows;
}

export function medalsWon(grade) {
  return medalRows(grade).filter((r) => r.got).length;
}
