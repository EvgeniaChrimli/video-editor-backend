import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

const readable = createReadStream(
  './uploads/projects/14ad0973-f933-41a9-89af-0045f53cd356/3c039ca2-f6db-499c-aade-2b6348338e15',
);

const writable = createWriteStream('./copy.mp3');

try {
  await pipeline(readable, writable);

  console.log('Writing completed');
} catch (error) {
  console.error('Writing failed', error);
}
