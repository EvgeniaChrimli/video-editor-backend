export interface FFprobeStream {
  codec_type: string;
  codec_name?: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
}

export interface FFprobeResult {
  streams: FFprobeStream[];
  format: {
    duration?: string;
  };
}
