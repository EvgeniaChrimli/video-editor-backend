import type {} from 'multer';
import { ParseFilePipe, MaxFileSizeValidator, Get } from '@nestjs/common';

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
import { mediaStorage } from './media.storage.js';
import { Media } from './entities/media.entity.js';

const MAX_FILESIZE = 20 * 1024 * 1024;

@Controller('projects/:projectId/media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: mediaStorage,
      limits: {
        fileSize: MAX_FILESIZE,
      },
    }),
  )
  upload(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: MAX_FILESIZE,
          }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.mediaService.create(projectId, file);
  }

  @Get()
  findAll(
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ): Promise<Media[]> {
    return this.mediaService.findAll(projectId);
  }
}
