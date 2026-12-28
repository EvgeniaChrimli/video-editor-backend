import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { ProcessingJobData } from './interfaces/processing-job-data.interface.js';
import { MediaService } from '../media/media.service.js';
import { isProcessingProgress } from './helpers/is-processing-progress.js';
import { buildProcessingStages } from './helpers/build-processing-stages.js';
import { ProcessingResult } from './interfaces/processing-result.interface.js';
import { ProcessingJobStatusResponse } from './interfaces/processing-job-status-response.interface.js';

@Injectable()
export class ProcessingService {
  constructor(
    @InjectQueue('media-processing')
    private readonly processingQueue: Queue<
      ProcessingJobData,
      ProcessingResult
    >,
    private readonly mediaService: MediaService,
  ) {}

  async createJob(
    data: ProcessingJobData,
  ): Promise<Job<ProcessingJobData, ProcessingResult>> {
    const media = await this.mediaService.findOne(data.projectId, data.mediaId);
    if (!media.mimeType.startsWith('video/')) {
      throw new BadRequestException('This operation requires a video file');
    }
    return this.processingQueue.add('remove-silence', data);
  }

  async getJobStatus(
    jobId: string,
    projectId: string,
    mediaId: string,
  ): Promise<ProcessingJobStatusResponse> {
    const job = await this.processingQueue.getJob(jobId);

    if (
      !job ||
      job.data.mediaId !== mediaId ||
      job.data.projectId !== projectId
    ) {
      throw new NotFoundException('Processing job not found');
    }
    const jobState = await job.getState();
    const progress = isProcessingProgress(job.progress) ? job.progress : null;

    const stages = buildProcessingStages(progress?.stage ?? null, jobState);

    return {
      jobId,
      status: jobState,
      progress: {
        percent: progress?.percent ?? 0,
        stage: progress?.stage ?? null,
        stagePercent: progress?.stagePercent ?? null,
        stages,
      },
      result: job.returnvalue ?? null,
      failedReason: job.failedReason ?? null,
    };
  }
}
