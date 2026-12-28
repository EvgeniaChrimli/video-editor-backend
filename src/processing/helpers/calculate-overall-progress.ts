import { PROCESSING_WEIGHTS } from '../constants/processing-weights.constant.js';
import { ProcessingStage } from '../interfaces/processing-progress.interface.js';

// Пока порядок свойств константы должен совпадать с последовательностью выполнения операций.
export const calculateOverallProgress = (
  stage: ProcessingStage,
  stagePercent: number,
): number => {
  if (stage === 'completed') {
    return 100;
  }

  let completedWeight = 0;

  for (const [name, weight] of Object.entries(PROCESSING_WEIGHTS)) {
    if (name === stage) {
      break;
    }

    completedWeight += weight;
  }

  const currentWeight = PROCESSING_WEIGHTS[stage];

  return Math.floor(completedWeight + (currentWeight * stagePercent) / 100);
};
