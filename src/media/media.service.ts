import { mkdir, writeFile, rm, rename } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { Injectable, BadRequestException } from '@nestjs/common';
import { ProjectsService } from '../projects/projects.service.js';
import type {} from 'multer';
import { randomUUID } from 'node:crypto';
import { Media } from './interfaces/media.interface.js';
import { fileTypeFromFile } from 'file-type';

const ALLOWED_MIME_TYPES = ['audio/mpeg', 'audio/wav', 'video/mp4'];

@Injectable()
export class MediaService {
  constructor(private readonly projectService: ProjectsService) {}
  private readonly media: Media[] = [];

  async create(projectId: string, file: Express.Multer.File): Promise<Media> {
    console.log('3. Service called');
    let currentFilePath = file.path;
    try {
      this.projectService.findOne(projectId);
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

      const createdAt = new Date();
      const createdFile: Media = {
        id: mediaId,
        projectId,
        originalName: file.originalname,
        mimeType: type.mime,
        size: file.size,
        storageKey,
        createdAt,
      };
      this.media.push(createdFile);

      return createdFile;
    } catch (error) {
      try {
        await rm(currentFilePath, { force: true });
      } catch (cleanupError) {
        console.error('Failed to remove file', cleanupError);
      }

      throw error;
    }
  }
}
