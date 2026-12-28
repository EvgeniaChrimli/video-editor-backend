import type { SilenceInterval } from '../../ffmpeg/interfaces/silence-interval.interface.js';
import type { VideoMetadata } from '../../ffmpeg/interfaces/video-metadata.interface.js';
import type { KeepInterval } from './keep-interval.interface.js';

export interface ProcessingResult {
  intervals: SilenceInterval[];
  metadata: VideoMetadata;
  keepIntervals: KeepInterval[];
  outputStorageKey: string;
}
