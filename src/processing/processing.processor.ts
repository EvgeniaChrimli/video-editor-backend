import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ProcessingJobData } from './interfaces/processing-job-data.interface.js';
import { setTimeout } from 'node:timers/promises';

@Processor('media-processing')
export class ProcessingProcessor extends WorkerHost {
  async process(job: Job<ProcessingJobData>) {
    for (let index = 0; index <= 100; index += 25) {
      await job.updateProgress(index);
      await setTimeout(2000);
    }
    return { message: 'Processing completed' };
  }
}
