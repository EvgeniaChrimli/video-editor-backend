import type { ProcessingProgress } from '../interfaces/processing-progress.interface.js';
import { PROCESSING_STAGES } from '../constants/processing-stages.constant.js';

export const isProcessingProgress = (
  value: unknown,
): value is ProcessingProgress => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'stage' in value &&
    'percent' in value &&
    'stagePercent' in value &&
    (value.stage === 'completed' ||
      PROCESSING_STAGES.some((stage) => stage === value.stage)) &&
    typeof value.percent === 'number' &&
    (typeof value.stagePercent === 'number' || value.stagePercent === null)
  );
};
