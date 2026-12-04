import type { DataSourceOptions } from 'typeorm';

export const getDatabaseConfig = (
  getEnv: (key: string) => string,
): DataSourceOptions => ({
  type: 'postgres',
  host: getEnv('POSTGRES_HOST'),
  port: Number(getEnv('POSTGRES_PORT')),
  username: getEnv('POSTGRES_USER'),
  password: getEnv('POSTGRES_PASSWORD'),
  database: getEnv('POSTGRES_DB'),
  synchronize: false,
});
