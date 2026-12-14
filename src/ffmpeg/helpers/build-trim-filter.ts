import { KeepInterval } from '../../processing/interfaces/keep-interval.interface.js';

export const buildTrimFilter = (intervals: KeepInterval[]): string => {
  const filters: string[] = [];
  const concatInputs: string[] = [];

  if (intervals.length === 0) {
    throw new Error('No intervals to keep');
  }

  intervals.forEach((interval, index) => {
    const videoFilter = `[0:v:0]trim=start=${interval.start}:end=${interval.end},setpts=PTS-STARTPTS[v${index}]`;
    const audioFilter = `[0:a:0]atrim=start=${interval.start}:end=${interval.end},asetpts=PTS-STARTPTS[a${index}]`;

    filters.push(videoFilter, audioFilter);

    const concatInput = `[v${index}][a${index}]`;
    concatInputs.push(concatInput);
  });

  const concatFilter = `${concatInputs.join('')}concat=n=${intervals.length}:v=1:a=1[outv][outa]`;

  filters.push(concatFilter);

  return filters.join(';');
};
