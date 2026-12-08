import { Module } from '@nestjs/common';
import { MediaService } from './media.service.js';
import { MediaController } from './media.controller.js';
import { ProjectsModule } from '../projects/projects.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Media } from './entities/media.entity.js';

@Module({
  imports: [ProjectsModule, TypeOrmModule.forFeature([Media])],
  providers: [MediaService],
  controllers: [MediaController],
  exports: [MediaService],
})
export class MediaModule {}
