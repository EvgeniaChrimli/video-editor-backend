import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ProcessingService } from './processing.service.js';

@Controller('projects/:projectId/media/:mediaId/processing')
export class ProcessingController {
  constructor(private readonly processingService: ProcessingService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ): Promise<{ jobId: string | undefined }> {
    const job = await this.processingService.createJob({ projectId, mediaId });
    return { jobId: job.id };
  }

  @Get(':jobId')
  getJobStatus(
    @Param('jobId') jobId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ) {
    return this.processingService.getJobStatus(jobId, projectId, mediaId);
  }
}
