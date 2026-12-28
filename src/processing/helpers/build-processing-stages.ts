import type { JobState } from 'bullmq';
import {
  ProcessingStage,
  ProcessingStageInfo,
  ProcessingStageStatus,
} from '../interfaces/processing-progress.interface.js';
import { PROCESSING_STAGES } from '../constants/processing-stages.constant.js';

export const buildProcessingStages = (
  currentStage: ProcessingStage | null,
  jobStatus: JobState | 'unknown',
): ProcessingStageInfo[] => {
  const currentIndex = PROCESSING_STAGES.findIndex(
    (stage) => stage === currentStage,
  );

  return PROCESSING_STAGES.map((stage, index) => {
    let status: ProcessingStageStatus = 'pending';

    switch (jobStatus) {
      case 'completed':
        status = 'completed';
        break;

      case 'active':
      case 'failed':
        if (index < currentIndex) {
          status = 'completed';
        } else if (index === currentIndex) {
          status = jobStatus;
        }
        break;

      default:
        status = 'pending';
    }

    return {
      name: stage,
      status,
    };
  });
};
