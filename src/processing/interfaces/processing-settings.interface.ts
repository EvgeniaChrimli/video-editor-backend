import type { ProcessingResult } from '../interfaces/processing-result.interface.js';

export interface ProcessingSettings {
  removeSilence: ProcessingSilenceSettings;
}

export interface ProcessingSilenceSettings {
  thresholdDb: number;
  minDuration: number;
  padding: number;
}

export type ProcessingJobResult = Omit<ProcessingResult, 'outputStorageKey'>;
