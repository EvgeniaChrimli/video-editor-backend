import { describe, it, expect } from 'vitest';
import { calculateOverallProgress } from './calculate-overall-progress.js';

describe('calculateOverallProgress', () => {
  it('should return 0 when processing starts', () => {
    const progress = calculateOverallProgress('analyzing', 0);

    expect(progress).toBe(0);
  });

  it('should return 3 when analysis is completed', () => {
    const progress = calculateOverallProgress('analyzing', 100);

    expect(progress).toBe(3);
  });

  it('should include the weight of previous stages', () => {
    const progress = calculateOverallProgress('detecting_silence', 100);

    expect(progress).toBe(10);
  });

  it('should handle a stage with zero weight', () => {
    const progress = calculateOverallProgress('calculating_intervals', 50);

    expect(progress).toBe(10);
  });

  it('should return 10 when rendering starts', () => {
    const progress = calculateOverallProgress('rendering', 0);

    expect(progress).toBe(10);
  });

  it('should calculate overall progress during rendering', () => {
    const progress = calculateOverallProgress('rendering', 50);

    expect(progress).toBe(55);
  });

  it('should round down fractional progress', () => {
    const progress = calculateOverallProgress('rendering', 25);

    expect(progress).toBe(32);
  });

  it('should return 100 when processing is completed', () => {
    const progress = calculateOverallProgress('completed', 100);

    expect(progress).toBe(100);
  });
});
