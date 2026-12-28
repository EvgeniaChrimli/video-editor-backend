import { JobState } from 'bullmq';

export type ProcessingStage =
  | 'analyzing'
  | 'detecting_silence'
  | 'calculating_intervals'
  | 'rendering'
  | 'completed';

export type ProcessingStageStatus =
  'pending' | 'active' | 'completed' | 'failed';

export interface ProcessingProgress {
  percent: number;
  stage: ProcessingStage;
  stagePercent: number | null;
}

export interface ProcessingStageInfo {
  name: Exclude<ProcessingStage, 'completed'>;
  status: ProcessingStageStatus;
}
