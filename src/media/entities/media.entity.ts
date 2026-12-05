import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { Project } from '../../projects/entities/projects.entity.js';

@Entity('media')
export class Media {
  @PrimaryColumn('uuid')
  id!: string;

  @ManyToOne(() => Project, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project!: Project;

  @Index()
  @Column({ name: 'project_id', type: 'uuid' })
  projectId!: string;

  @Column({
    name: 'original_name',
    type: 'varchar',
    length: 255,
  })
  originalName!: string;

  @Column({
    name: 'mime_type',
    type: 'varchar',
    length: 100,
  })
  mimeType!: string;

  @Column({ type: 'integer' })
  size!: number;

  @Column({
    name: 'storage_key',
    type: 'text',
  })
  storageKey!: string;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt!: Date;
}
