import { Module } from '@nestjs/common';
import { FfprobeService } from './ffprobe.service.js';

@Module({
  providers: [FfprobeService]
})
export class FfmpegModule {}
