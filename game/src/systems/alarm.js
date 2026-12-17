// The alarm: raised at full WARY, it locks the exit for a few seconds and
// raises every guard's floor. It decays, so a bad moment is priced, not fatal.
import { DETECT } from '../config.js';

export function makeAlarm() {
  return { level: 0, lock: 0, raised: 0 };
}

export function updateAlarm(alarm, wary, dt) {
  if (wary >= 100 && alarm.lock <= 0) {
    alarm.lock = DETECT.alarmLock;
    alarm.raised += 1;
    alarm.level = Math.min(100, alarm.level + 40);
  }
  if (alarm.lock > 0) alarm.lock = Math.max(0, alarm.lock - dt);
  else alarm.level = Math.max(0, alarm.level - 9 * dt);
  return alarm;
}

export function exitLocked(alarm) {
  return alarm.lock > 0;
}

export function alarmLabel(alarm) {
  if (alarm.lock > 0) return `ALARM ${Math.ceil(alarm.lock)} s`;
  return alarm.level > 1 ? `settling ${Math.round(alarm.level)}%` : 'quiet';
}
