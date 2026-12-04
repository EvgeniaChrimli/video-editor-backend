import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Project } from '../projects/entities/projects.entity.js';
import { getDatabaseConfig } from './database.config.js';

export default new DataSource({
  ...getDatabaseConfig((key) => {
    const value = process.env[key];

    if (value === undefined) {
      throw new Error(`Missing environment variable: ${key}`);
    }

    return value;
  }),
  entities: [Project],
  migrations: ['src/database/migrations/*.ts'],
});
