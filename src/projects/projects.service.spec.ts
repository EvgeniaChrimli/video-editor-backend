import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service.js';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Project } from './entities/projects.entity.js';
import { vi } from 'vitest';

const mockRepository = {
  create: vi.fn(),
  save: vi.fn(),
  find: vi.fn(),
  findOneBy: vi.fn(),
};

describe('ProjectsService', () => {
  let service: ProjectsService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: getRepositoryToken(Project),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
  });

  it('should create and save a project', async () => {
    const name = 'My first project';

    const entity = { name };
    const savedProject = {
      id: 'project_id',
      name,
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockRepository.create.mockReturnValue(entity);
    mockRepository.save.mockResolvedValue(savedProject);

    const project = await service.create(name);

    expect(mockRepository.create).toHaveBeenCalledWith({ name });
    expect(mockRepository.save).toHaveBeenCalledWith(entity);
    expect(project).toEqual(savedProject);
  });

  it('should return empty array if has no any projects', async () => {
    mockRepository.find.mockResolvedValue([]);

    const projects = await service.findAll();

    expect(mockRepository.find).toHaveBeenCalledTimes(1);
    expect(projects).toEqual([]);
  });

  it('should return an array with projects', async () => {
    const savedProjects = [
      {
        id: 'project_id',
        name: 'My first project',
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    mockRepository.find.mockResolvedValue(savedProjects);

    const projects = await service.findAll();

    expect(mockRepository.find).toHaveBeenCalledTimes(1);
    expect(projects).toEqual(savedProjects);
  });

  it('should return a project by ID', async () => {
    const savedProject = {
      id: 'project_id',
      name: 'My first project',
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockRepository.findOneBy.mockResolvedValue(savedProject);

    const project = await service.findOne(savedProject.id);

    expect(mockRepository.findOneBy).toHaveBeenCalledWith({
      id: savedProject.id,
    });

    expect(project).toEqual(savedProject);
  });
});
