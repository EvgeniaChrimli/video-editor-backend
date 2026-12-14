import { Module } from '@nestjs/common';
import { FfprobeService } from './ffprobe.service.js';
import { FfmpegService } from './ffmpeg.service.js';

@Module({
  providers: [FfprobeService, FfmpegService],
  exports: [FfprobeService, FfmpegService],
})
export class FfmpegModule {}
