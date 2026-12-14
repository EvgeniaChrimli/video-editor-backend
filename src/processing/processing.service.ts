import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Job, Queue } from 'bullmq';
import { ProcessingJobData } from './interfaces/processing-job-data.interface.js';
import { MediaService } from '../media/media.service.js';

@Injectable()
export class ProcessingService {
  constructor(
    @InjectQueue('media-processing')
    private readonly processingQueue: Queue<ProcessingJobData>,
    private readonly mediaService: MediaService,
  ) {}

  async createJob(data: ProcessingJobData): Promise<Job<ProcessingJobData>> {
    const media = await this.mediaService.findOne(data.projectId, data.mediaId);
    if (!media.mimeType.startsWith('video/')) {
      throw new BadRequestException('This operation requires a video file');
    }
    return this.processingQueue.add('remove-silence', data);
  }

  async getJobStatus(jobId: string, projectId: string, mediaId: string) {
    const job = await this.processingQueue.getJob(jobId);

    if (
      !job ||
      job.data.mediaId !== mediaId ||
      job.data.projectId !== projectId
    ) {
      throw new NotFoundException('Processing job not found');
    }
    const jobState = await job.getState();
    return {
      jobId: job.id,
      status: jobState,
      progress: job.progress,
      result: job.returnvalue,
      failedReason: job.failedReason ?? null,
    };
  }
}
