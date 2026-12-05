import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.config.js';
import request from 'supertest';
import { DataSource } from 'typeorm';

describe('ProjectsController (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();

    dataSource = app.get(DataSource);

    const [result] = await dataSource.query(
      'SELECT current_database() AS database',
    );

    if (result.database !== 'video_editor_test') {
      throw new Error('Invalid database for E2E testing');
    }
  });

  beforeEach(async () => {
    await dataSource.query('TRUNCATE TABLE media, projects');
  });

  afterAll(async () => {
    await app?.close();
  });

  it('should create a project', async () => {
    const response = await request(app.getHttpServer())
      .post('/projects')
      .send({ name: 'my proj' })
      .expect(201);

    expect(response.body).toMatchObject({
      name: 'my proj',
      status: 'draft',
    });

    expect(response.body).toMatchObject({
      id: expect.any(String),
      name: 'my proj',
      status: 'draft',
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    expect(response.body.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );

    expect(Number.isNaN(Date.parse(response.body.createdAt))).toBe(false);
    expect(Number.isNaN(Date.parse(response.body.updatedAt))).toBe(false);
  });

  it('should generate unique UUIDs for projects', async () => {
    const first = await request(app.getHttpServer())
      .post('/projects')
      .send({ name: 'First project' })
      .expect(201);

    const second = await request(app.getHttpServer())
      .post('/projects')
      .send({ name: 'Second project' })
      .expect(201);

    expect(first.body.id).not.toBe(second.body.id);
  });
});
