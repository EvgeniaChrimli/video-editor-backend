import { ProcessingStage } from '../interfaces/processing-progress.interface.js';

export const PROCESSING_STAGES: Exclude<ProcessingStage, 'completed'>[] = [
  'analyzing',
  'detecting_silence',
  'calculating_intervals',
  'rendering',
];
