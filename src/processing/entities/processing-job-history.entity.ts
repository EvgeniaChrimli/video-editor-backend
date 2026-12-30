import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProcessingJobStatus } from '../enums/processing-job-status.enum.js';
import { ProcessingStage } from '../interfaces/processing-progress.interface.js';
import { ProcessingJob } from './processing-job.entity.js';

@Entity('processing_job_history')
export class ProcessingJobHistory {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Index()
  @Column({ name: 'job_id', type: 'uuid' })
  jobId!: string;

  @ManyToOne(() => ProcessingJob, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'job_id' })
  job!: ProcessingJob;

  @Column({
    type: 'enum',
    enum: ProcessingJobStatus,
    enumName: 'processing_job_status',
  })
  status!: ProcessingJobStatus;

  @Column({
    name: 'stage',
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  stage!: Exclude<ProcessingStage, 'completed'> | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt!: Date;
}
