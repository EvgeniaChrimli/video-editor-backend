import { Test, TestingModule } from '@nestjs/testing';
import { MediaService } from './media.service.js';
import { ProjectsService } from '../projects/projects.service.js';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Media } from './entities/media.entity.js';
import { vi } from 'vitest';

const mockProjectsService = {
  findOne: vi.fn(),
};

const mockMediaRepository = {
  create: vi.fn(),
  save: vi.fn(),
};

describe('MediaService', () => {
  let service: MediaService;

  beforeEach(async () => {
    vi.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MediaService,
        {
          provide: ProjectsService,
          useValue: mockProjectsService,
        },
        {
          provide: getRepositoryToken(Media),
          useValue: mockMediaRepository,
        },
      ],
    }).compile();

    service = module.get<MediaService>(MediaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
