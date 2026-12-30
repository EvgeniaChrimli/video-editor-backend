import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { ProcessingJobStatus } from '../enums/processing-job-status.enum.js';
import { Project } from '../../projects/entities/projects.entity.js';
import type {
  ProcessingJobResult,
  ProcessingSettings,
} from '../interfaces/processing-settings.interface.js';
import { ProcessingStage } from '../interfaces/processing-progress.interface.js';

@Entity('processing_jobs')
export class ProcessingJob {
  @PrimaryColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @ManyToOne(() => Project, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project!: Project;

  @Column({
    type: 'enum',
    enum: ProcessingJobStatus,
    default: ProcessingJobStatus.QUEUED,
    enumName: 'processing_job_status',
  })
  status!: ProcessingJobStatus;

  @Column({
    name: 'current_stage',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  currentStage!: Exclude<ProcessingStage, 'completed'> | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt!: Date;

  @Column({
    name: 'output_storage_key',
    type: 'text',
    nullable: true,
  })
  outputStorageKey!: string | null;

  @Column({
    name: 'error_message',
    type: 'text',
    nullable: true,
  })
  errorMessage!: string | null;

  @Column({
    name: 'started_at',
    type: 'timestamptz',
    nullable: true,
  })
  startedAt!: Date | null;

  @Column({
    name: 'finished_at',
    type: 'timestamptz',
    nullable: true,
  })
  finishedAt!: Date | null;

  @Column({
    type: 'jsonb',
  })
  settings!: ProcessingSettings;

  @Column({
    type: 'jsonb',
    nullable: true,
  })
  result!: ProcessingJobResult;
}
