import { Injectable } from '@nestjs/common';
import type { SilenceInterval } from './interfaces/silence-interval.interface.js';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import type { KeepInterval } from '../processing/interfaces/keep-interval.interface.js';
import { buildTrimFilter } from './helpers/build-trim-filter.js';

@Injectable()
export class FfmpegService {
  detectSilence(filePath: string): Promise<SilenceInterval[]> {
    return new Promise((res, rej) => {
      const args = [
        '-hide_banner',
        '-i',
        filePath,
        '-af',
        'silencedetect=noise=-35dB:d=0.5',
        '-vn',
        '-f',
        'null',
        '-',
      ];

      const child = spawn('ffmpeg', args, {
        stdio: ['ignore', 'ignore', 'pipe'],
      });
      const reader = createInterface({
        input: child.stderr,
        crlfDelay: Infinity,
      });

      const intervals: SilenceInterval[] = [];

      let currentStart: number | null = null;

      reader.on('line', (line) => {
        const match = line.match(/silence_start:\s*(-?\d+(?:\.\d+)?)/);
        const matchEnd = line.match(/silence_end:\s*(-?\d+(?:\.\d+)?)/);

        if (match) {
          currentStart = Number(match[1]);
        }

        if (matchEnd && currentStart !== null) {
          const end = Number(matchEnd[1]);
          intervals.push({
            start: currentStart,
            end: end,
          });

          currentStart = null;
        }
      });
      child.on('error', (error) => {
        rej(error);
      });

      child.on('close', (code) => {
        if (code === 0) {
          res(intervals);
        } else {
          rej(new Error(`FFmpeg exited with code ${code}`));
        }
      });
    });
  }

  trimVideo(
    inputPath: string,
    outputPath: string,
    intervals: KeepInterval[],
    onProgress?: (percent: number) => void,
  ): Promise<void> {
    const expectedDuration = intervals.reduce(
      (total, interval) => total + (interval.end - interval.start),
      0,
    );
    if (!Number.isFinite(expectedDuration) || expectedDuration <= 0) {
      return Promise.reject(new Error('Invalid expected duration'));
    }
    let lastProgress = -1;

    return new Promise((res, rej) => {
      const filter = buildTrimFilter(intervals);
      const args = [
        '-i',
        inputPath,
        '-filter_complex',
        filter,
        '-map',
        '[outv]',
        '-map',
        '[outa]',
        '-c:v',
        'libx264',
        '-c:a',
        'aac',
        '-hide_banner',
        '-nostats',
        '-progress',
        'pipe:1',
        outputPath,
      ];

      const child = spawn('ffmpeg', args, {
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      const reader = createInterface({
        input: child.stdout,
        crlfDelay: Infinity,
      });

      reader.on('line', (line) => {
        if (!line.startsWith('out_time_us=')) return;

        const value = line.split('=')[1];
        const outTimeUs = Number(value);

        if (!Number.isFinite(outTimeUs)) return;

        const processedSeconds = outTimeUs / 1_000_000;

        const percent = (processedSeconds / expectedDuration) * 100;
        const progress = Math.min(99, Math.max(0, Math.floor(percent)));
        if (progress > lastProgress) {
          lastProgress = progress;
          onProgress?.(progress);
        }
      });

      child.stderr.on('data', (chunk) => {
        console.log(chunk.toString());
      });

      child.on('error', (error) => {
        rej(error);
      });

      child.on('close', (code) => {
        if (code === 0) {
          onProgress?.(100);
          res();
        } else {
          rej(new Error(`FFmpeg exited with code ${code}`));
        }
      });
    });
  }
}
