import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

export const mediaStorage = diskStorage({
  destination: join(process.cwd(), 'uploads', 'temp'),
  filename: (_req, _file, callback) => {
    const filename = randomUUID();
    callback(null, filename);
  },
});
