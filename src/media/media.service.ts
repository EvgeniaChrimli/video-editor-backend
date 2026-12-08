import { mkdir, rm, rename } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ProjectsService } from '../projects/projects.service.js';
import type {} from 'multer';
import { randomUUID } from 'node:crypto';
import { fileTypeFromFile } from 'file-type';
import { InjectRepository } from '@nestjs/typeorm';
import { Media } from './entities/media.entity.js';
import { Repository } from 'typeorm';

const ALLOWED_MIME_TYPES = ['audio/mpeg', 'audio/wav', 'video/mp4'];

@Injectable()
export class MediaService {
  constructor(
    private readonly projectService: ProjectsService,

    @InjectRepository(Media)
    private readonly mediaRepository: Repository<Media>,
  ) {}

  async create(projectId: string, file: Express.Multer.File): Promise<Media> {
    let currentFilePath = file.path;
    try {
      await this.projectService.findOne(projectId);
      const mediaId = randomUUID();
      const storageKey = `projects/${projectId}/${mediaId}`;

      const filePath = join(process.cwd(), 'uploads', storageKey);
      const type = await fileTypeFromFile(currentFilePath);
      if (!type || !ALLOWED_MIME_TYPES.includes(type.mime)) {
        throw new BadRequestException('Unsupported file type');
      }

      await mkdir(dirname(filePath), { recursive: true });
      await rename(file.path, filePath);
      currentFilePath = filePath;

      const createdFile = this.mediaRepository.create({
        id: mediaId,
        projectId,
        originalName: file.originalname,
        mimeType: type.mime,
        size: file.size,
        storageKey,
      });

      return await this.mediaRepository.save(createdFile);
    } catch (error) {
      try {
        await rm(currentFilePath, { force: true });
      } catch (cleanupError) {
        console.error('Failed to remove file', cleanupError);
      }

      throw error;
    }
  }

  async findAll(projectId: string): Promise<Media[]> {
    await this.projectService.findOne(projectId);
    return this.mediaRepository.find({
      where: {
        projectId: projectId,
      },
    });
  }

  async findOne(projectId: string, mediaId: string): Promise<Media> {
    const file = await this.mediaRepository.findOneBy({
      id: mediaId,
      projectId,
    });

    if (!file) {
      throw new NotFoundException('No match files');
    }

    return file;
  }
}
