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

export interface ProcessingJobProgress {
  percent: number;
  stages: ProcessingStageInfo[];
}
