import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const filePath = 'C:/Users/user/Videos/2026-11-16 14-13-15.mp4';
const args = [
  '-v',
  'error',
  '-show_format',
  '-show_streams',
  '-of',
  'json',
  filePath,
];

try {
  const { stdout } = await execFileAsync('ffprobe', args);
  const result = JSON.parse(stdout);
  const duration = Number(result.format.duration);
  const video = result.streams.find((stream) => stream.codec_type === 'video');
  const audio = result.streams.find((stream) => stream.codec_type === 'audio');

  if (!video) {
    throw new Error('Video stream not found');
  }

  const [numerator, denominator] = video.avg_frame_rate.split('/').map(Number);

  const fps = denominator !== 0 ? numerator / denominator : null;

  const metaData = {
    duration,
    width: video.width,
    height: video.height,
    fps,
    videoCodec: video.codec_name,
    audioCodec: audio?.codec_name ?? null,
    hasAudio: Boolean(audio),
  };
  console.log(metaData);
} catch (error) {
  console.log(error);
}
