import { ProcessingStage } from '../interfaces/processing-progress.interface.js';

export const PROCESSING_WEIGHTS: Record<
  Exclude<ProcessingStage, 'completed'>,
  number
> = {
  analyzing: 3,
  detecting_silence: 7,
  calculating_intervals: 0,
  rendering: 90,
};
