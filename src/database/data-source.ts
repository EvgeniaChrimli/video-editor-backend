import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Project } from '../projects/entities/projects.entity.js';
import { getDatabaseConfig } from './database.config.js';
import { Media } from '../media/entities/media.entity.js';
import { ProcessingJob } from '../processing/entities/processing-job.entity.js';
import { ProcessingJobHistory } from '../processing/entities/processing-job-history.entity.js';

config({
  path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
});

if (
  process.env.NODE_ENV === 'test' &&
  process.env.POSTGRES_DB !== 'video_editor_test'
) {
  throw new Error('Invalid database for testing');
}

export default new DataSource({
  ...getDatabaseConfig((key) => {
    const value = process.env[key];

    if (value === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }

    return value;
  }),
  entities: [Project, Media, ProcessingJob, ProcessingJobHistory],
  migrations: ['src/database/migrations/*.ts'],
});
