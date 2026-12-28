import { describe, it, expect } from 'vitest';
import { buildProcessingStages } from './build-processing-stages.js';

describe('buildProcessingStages', () => {
  it('should return pending stages when job is waiting', () => {
    const stages = buildProcessingStages(null, 'waiting');

    expect(stages).toEqual([
      { name: 'analyzing', status: 'pending' },
      { name: 'detecting_silence', status: 'pending' },
      { name: 'calculating_intervals', status: 'pending' },
      { name: 'rendering', status: 'pending' },
    ]);
  });

  it('should mark silence detection as active', () => {
    const stages = buildProcessingStages('detecting_silence', 'active');

    expect(stages).toEqual([
      { name: 'analyzing', status: 'completed' },
      { name: 'detecting_silence', status: 'active' },
      { name: 'calculating_intervals', status: 'pending' },
      { name: 'rendering', status: 'pending' },
    ]);
  });

  it('should mark rendering as failed', () => {
    const stages = buildProcessingStages('rendering', 'failed');

    expect(stages).toEqual([
      { name: 'analyzing', status: 'completed' },
      { name: 'detecting_silence', status: 'completed' },
      { name: 'calculating_intervals', status: 'completed' },
      { name: 'rendering', status: 'failed' },
    ]);
  });

  it('should mark all stages as completed', () => {
    const stages = buildProcessingStages('completed', 'completed');

    expect(stages).toEqual([
      { name: 'analyzing', status: 'completed' },
      { name: 'detecting_silence', status: 'completed' },
      { name: 'calculating_intervals', status: 'completed' },
      { name: 'rendering', status: 'completed' },
    ]);
  });
});
