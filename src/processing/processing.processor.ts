import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ProcessingJobData } from './interfaces/processing-job-data.interface.js';
import { MediaService } from '../media/media.service.js';
import { FfprobeService } from '../ffmpeg/ffprobe.service.js';
import { join, dirname } from 'node:path';
import { FfmpegService } from '../ffmpeg/ffmpeg.service.js';
import { calculateKeepIntervals } from './helpers/calculate-keep-intervals.js';
import { mkdir } from 'node:fs/promises';

@Processor('media-processing')
export class ProcessingProcessor extends WorkerHost {
  constructor(
    private readonly mediaService: MediaService,
    private readonly ffprobeService: FfprobeService,
    private readonly ffmpegService: FfmpegService,
  ) {
    super();
  }
  async process(job: Job<ProcessingJobData>) {
    const { projectId, mediaId } = job.data;

    const media = await this.mediaService.findOne(projectId, mediaId);
    const filePath = join(process.cwd(), 'uploads', media.storageKey);

    const metadata = await this.ffprobeService.getMetaData(filePath);
    if (!metadata.hasAudio) {
      throw new Error('Video has no audio track');
    }
    const intervals = await this.ffmpegService.detectSilence(filePath);
    const keepIntervals = calculateKeepIntervals(intervals, metadata.duration);

    const outputStorageKey = `projects/${projectId}/processed/${job.id}.mp4`;

    const outputPath = join(process.cwd(), 'uploads', outputStorageKey);
    await mkdir(dirname(outputPath), { recursive: true });
    await this.ffmpegService.trimVideo(filePath, outputPath, keepIntervals);
    return {
      intervals,
      metadata,
      keepIntervals,
      outputStorageKey,
    };
  }
}
