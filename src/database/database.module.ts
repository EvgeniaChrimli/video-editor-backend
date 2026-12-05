import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './database.config.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        console.log(
          'Connected database config:',
          configService.getOrThrow<string>('POSTGRES_DB'),
        );

        console.log('Process env port:', process.env.POSTGRES_PORT);

        console.log(
          'ConfigService port:',
          configService.getOrThrow<string>('POSTGRES_PORT'),
        );
        return {
          ...getDatabaseConfig((key) => configService.getOrThrow<string>(key)),
          autoLoadEntities: true,
        };
      },
    }),
  ],
})
export class DatabaseModule {}
