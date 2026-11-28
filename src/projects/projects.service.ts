import { Injectable, NotFoundException } from '@nestjs/common';
import { Project } from './interfaces/project.interface.js';
import { randomUUID } from 'node:crypto';

@Injectable()
export class ProjectsService {
  private readonly projects: Project[] = [];

  create(name: string): Project {
    const now = new Date();

    const project: Project = {
      id: randomUUID(),
      name,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };

    this.projects.push(project);
    return project;
  }

  findAll(): Project[] {
    return this.projects;
  }

  findOne(id: string): Project {
    const project = this.projects.find((p) => p.id === id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }
}
