import { describe, it, expect } from 'vitest';
import { calculateKeepIntervals } from './calculate-keep-intervals.js';

describe('calculateKeepIntervals', () => {
  it('should keep the entire video when there is no silence', () => {
    const result = calculateKeepIntervals([], 20);

    expect(result).toEqual([{ start: 0, end: 20 }]);
  });

  it('should remove silence at the beginning', () => {
    const silenceIntervals = [{ start: 0, end: 3 }];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([{ start: 3, end: 20 }]);
  });

  it('should remove silence at the end', () => {
    const silenceIntervals = [{ start: 15, end: 20 }];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([{ start: 0, end: 15 }]);
  });

  it('should remove silence in the middle', () => {
    const silenceIntervals = [{ start: 5, end: 10 }];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([
      { start: 0, end: 5 },
      { start: 10, end: 20 },
    ]);
  });

  it('should remove multiple silence intervals', () => {
    const silenceIntervals = [
      { start: 2, end: 4 },
      { start: 8, end: 10 },
      { start: 15, end: 18 },
    ];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([
      { start: 0, end: 2 },
      { start: 4, end: 8 },
      { start: 10, end: 15 },
      { start: 18, end: 20 },
    ]);
  });

  it('should remove silence at both the beginning and the end', () => {
    const silenceIntervals = [
      { start: 0, end: 3 },
      { start: 17, end: 20 },
    ];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([{ start: 3, end: 17 }]);
  });

  it('should return an empty array when the entire video is silent', () => {
    const silenceIntervals = [{ start: 0, end: 20 }];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([]);
  });

  it('should ignore a very short remaining fragment at the end', () => {
    const silenceIntervals = [{ start: 15, end: 19.98 }];

    const result = calculateKeepIntervals(silenceIntervals, 20);

    expect(result).toEqual([{ start: 0, end: 15 }]);
  });
});
