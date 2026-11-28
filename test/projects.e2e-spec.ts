import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.config.js';
import request from 'supertest';

describe('ProjectsController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should create a project', async () => {
    const responce = await request(app.getHttpServer())
      .post('/projects')
      .send({ name: 'my proj' })
      .expect(201);

    expect(responce.body).toMatchObject({
      name: 'my proj',
      status: 'draft',
    });
  });
});
