import type {} from 'multer';
import {
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service.js';

@Controller('projects/:projectId/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.mediaService.create(projectId, file);
  }
}
