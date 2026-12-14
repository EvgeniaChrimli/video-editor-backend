import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ProcessingController } from './processing.controller.js';
import { ProcessingService } from './processing.service.js';
import { ProcessingProcessor } from './processing.processor.js';
import { MediaModule } from '../media/media.module.js';
import { FfmpegModule } from '../ffmpeg/ffmpeg.module.js';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'media-processing',
    }),
    MediaModule,
    FfmpegModule,
  ],
  controllers: [ProcessingController],
  providers: [ProcessingService, ProcessingProcessor],
})
export class ProcessingModule {}
