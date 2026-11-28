import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service.js';
import { NotFoundException } from '@nestjs/common';

describe('ProjectsService', () => {
  let service: ProjectsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectsService],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
  });

  it('should create a project with default values', () => {
    const name = 'My first project';

    const project = service.create(name);

    expect(project).toEqual({
      id: expect.any(String),
      name,
      status: 'draft',
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    });
  });

  it('should return empty array if has no any projects', () => {
    const project = service.findAll();

    expect(project).toEqual([]);
  });

  it('should return an array with projects', () => {
    const project = service.create('My first project');

    const projects = service.findAll();

    expect(projects).toEqual([project]);
  });

  it('should generate unique uuid for each project', () => {
    const firstproject = service.create('My first project');
    const secondproject = service.create('My first project');

    expect(firstproject.id).not.toBe(secondproject.id);
  });

  it('should return a project by ID', () => {
    const firstproject = service.create('My first project');
    const secondproject = service.create('My first project');

    const oneProject = service.findOne(secondproject.id);

    expect(oneProject.id).not.toBe(firstproject.id);
  });

  it('should throw NotFoundException when project does not exist', () => {
    const id = 'vbdjvbjdbvj';
    expect(() => service.findOne(id)).toThrow(NotFoundException);
  });
});
