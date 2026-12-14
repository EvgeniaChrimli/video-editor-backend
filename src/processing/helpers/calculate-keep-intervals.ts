import { SilenceInterval } from '../../ffmpeg/interfaces/silence-interval.interface.js';
import { KeepInterval } from '../interfaces/keep-interval.interface.js';

export const calculateKeepIntervals = (
  silenceIntervals: SilenceInterval[],
  duration: number,
): KeepInterval[] => {
  const keepIntervals: KeepInterval[] = [];
  let cursor = 0;

  for (const interval of silenceIntervals) {
    // Сохраняем участок перед паузой
    if (interval.start > cursor) {
      keepIntervals.push({
        start: cursor,
        end: interval.start,
      });
    }

    // Пропускаем паузу
    cursor = interval.end;
  }

  // Сохраняем оставшийся участок видео
  if (cursor < duration) {
    keepIntervals.push({
      start: cursor,
      end: duration,
    });
  }

  return keepIntervals.filter(
    (interval) => interval.end - interval.start >= 0.1,
  );
};
