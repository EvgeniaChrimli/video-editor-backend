import { JobState } from 'bullmq';
import {
  ProcessingProgress,
  ProcessingStage,
  ProcessingStageInfo,
} from './processing-progress.interface.js';
import { ProcessingResult } from './processing-result.interface.js';

export interface ProcessingJobStatusResponse {
  jobId: string;
  status: JobState | 'unknown';
  progress: ProcessingJobProgress;
  result: ProcessingResult | null;
  failedReason: string | null;
}

export type ProcessingJobProgress = Omit<ProcessingProgress, 'stage'> & {
  stage: ProcessingStage | null;
  stages: ProcessingStageInfo[];
};
