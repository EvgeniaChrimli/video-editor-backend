import { Injectable } from '@nestjs/common';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { VideoMetadata } from './interfaces/video-metadata.interface.js';
import { FFprobeResult } from './interfaces/ffprobe-result.interface.js';

// позже сделать runtime-валидацию ответа FFprobe

const execFileAsync = promisify(execFile);

@Injectable()
export class FfprobeService {
  async getMetaData(filePath: string): Promise<VideoMetadata> {
    const args = [
      '-v',
      'error',
      '-show_format',
      '-show_streams',
      '-of',
      'json',
      filePath,
    ];

    const { stdout } = await execFileAsync('ffprobe', args);
    const result: FFprobeResult = JSON.parse(stdout);
    const duration = Number(result.format.duration);
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new Error('Invalid video duration');
    }
    const video = result.streams.find(
      (stream) => stream.codec_type === 'video',
    );
    const audio = result.streams.find(
      (stream) => stream.codec_type === 'audio',
    );

    if (!video) {
      throw new Error('Video stream not found');
    }
    if (!video.width || !video.height || !video.codec_name) {
      throw new Error('Incomplete video metadata');
    }
    let fps: number | null = null;

    if (video.avg_frame_rate) {
      const [numerator, denominator] = video.avg_frame_rate
        .split('/')
        .map(Number);

      if (
        Number.isFinite(numerator) &&
        Number.isFinite(denominator) &&
        numerator > 0 &&
        denominator > 0
      ) {
        fps = numerator / denominator;
      }
    }
    return {
      duration,
      width: video.width,
      height: video.height,
      fps,
      videoCodec: video.codec_name,
      audioCodec: audio?.codec_name ?? null,
      hasAudio: Boolean(audio),
    };
  }
}
