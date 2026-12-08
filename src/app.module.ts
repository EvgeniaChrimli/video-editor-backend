import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProjectsModule } from './projects/projects.module.js';
import { MediaModule } from './media/media.module.js';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module.js';
import { QueueModule } from './queues/queues.module.js';
import { ProcessingModule } from './processing/processing.module.js';
import { FfmpegModule } from './ffmpeg/ffmpeg.module.js';

@Module({
  imports: [
    ProjectsModule,
    MediaModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
    }),
    DatabaseModule,
    QueueModule,
    ProcessingModule,
    FfmpegModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
