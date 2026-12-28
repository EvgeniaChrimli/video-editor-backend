import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ProcessingJobData } from './interfaces/processing-job-data.interface.js';
import { MediaService } from '../media/media.service.js';
import { FfprobeService } from '../ffmpeg/ffprobe.service.js';
import { join, dirname } from 'node:path';
import { FfmpegService } from '../ffmpeg/ffmpeg.service.js';
import { calculateKeepIntervals } from './helpers/calculate-keep-intervals.js';
import { mkdir } from 'node:fs/promises';
import type {
  ProcessingProgress,
  ProcessingStage,
} from './interfaces/processing-progress.interface.js';
import { calculateOverallProgress } from './helpers/calculate-overall-progress.js';
import { ProcessingResult } from './interfaces/processing-result.interface.js';

@Processor('media-processing')
export class ProcessingProcessor extends WorkerHost {
  constructor(
    private readonly mediaService: MediaService,
    private readonly ffprobeService: FfprobeService,
    private readonly ffmpegService: FfmpegService,
  ) {
    super();
  }
  async process(job: Job<ProcessingJobData>): Promise<ProcessingResult> {
    const { projectId, mediaId } = job.data;

    const media = await this.mediaService.findOne(projectId, mediaId);
    const filePath = join(process.cwd(), 'uploads', media.storageKey);

    await this.updateProgress(job, 'analyzing', null);
    const metadata = await this.ffprobeService.getMetaData(filePath);
    if (!metadata.hasAudio) {
      throw new Error('Video has no audio track');
    }

    await this.updateProgress(job, 'detecting_silence', null);
    const intervals = await this.ffmpegService.detectSilence(filePath);

    await this.updateProgress(job, 'calculating_intervals', null);
    const keepIntervals = calculateKeepIntervals(intervals, metadata.duration);

    const outputStorageKey = `projects/${projectId}/processed/${job.id}.mp4`;
    const outputPath = join(process.cwd(), 'uploads', outputStorageKey);
    await mkdir(dirname(outputPath), { recursive: true });

    await this.updateProgress(job, 'rendering', 0);

    let progressChain = Promise.resolve();

    await this.ffmpegService.trimVideo(
      filePath,
      outputPath,
      keepIntervals,
      (percent) => {
        if (percent === 100) return;

        progressChain = progressChain
          .then(() => this.updateProgress(job, 'rendering', percent))
          .catch((error) => {
            console.error('Failed to update progress', error);
          });
      },
    );

    // Дожидаемся завершения всех обновлений
    await progressChain;
    await this.updateProgress(job, 'completed', 100);

    return {
      intervals,
      metadata,
      keepIntervals,
      outputStorageKey,
    };
  }

  private async updateProgress(
    job: Job<ProcessingJobData>,
    stage: ProcessingStage,
    stagePercent: number | null,
  ): Promise<void> {
    const progress: ProcessingProgress = {
      stage,
      stagePercent,
      percent: calculateOverallProgress(stage, stagePercent ?? 0),
    };

    await job.updateProgress(progress);
  }
}
