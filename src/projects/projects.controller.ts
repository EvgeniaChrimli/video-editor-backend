import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ProjectsService } from './projects.service.js';
import {
  type CreateProjectDto,
  createProjectSchema,
} from './dto/create-project.dto.js';
import { Project } from './entities/projects.entity.js';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectService: ProjectsService) {}

  @Post()
  create(
    @Body({ schema: createProjectSchema }) dto: CreateProjectDto,
  ): Promise<Project> {
    return this.projectService.create(dto.name);
  }

  @Get()
  findAll(): Promise<Project[]> {
    return this.projectService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Project> {
    return this.projectService.findOne(id);
  }
}
