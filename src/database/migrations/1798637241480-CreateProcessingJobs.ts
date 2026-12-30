import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProcessingJobs1798637241480 implements MigrationInterface {
  name = 'CreateProcessingJobs1798637241480';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."processing_job_status" AS ENUM('queued', 'processing', 'completed', 'failed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "processing_jobs" ("id" uuid NOT NULL, "project_id" uuid NOT NULL, "status" "public"."processing_job_status" NOT NULL DEFAULT 'queued', "current_stage" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "output_storage_key" text, "error_message" text, "started_at" TIMESTAMP WITH TIME ZONE, "finished_at" TIMESTAMP WITH TIME ZONE, "settings" jsonb NOT NULL, "result" jsonb, CONSTRAINT "PK_fd8dafc69f177c1f23505072188" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_500d8109e53c11f99eb3833cc2" ON "processing_jobs"  ("project_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "processing_job_history" ("id" SERIAL NOT NULL, "job_id" uuid NOT NULL, "status" "public"."processing_job_status" NOT NULL, "stage" character varying(100), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_5a5263b30197e1d9aee2be63e78" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_481dd5ca9643cfb10b49af78e6" ON "processing_job_history"  ("job_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "processing_jobs" ADD CONSTRAINT "FK_500d8109e53c11f99eb3833cc27" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "processing_job_history" ADD CONSTRAINT "FK_481dd5ca9643cfb10b49af78e6d" FOREIGN KEY ("job_id") REFERENCES "processing_jobs"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "processing_job_history"
     DROP CONSTRAINT "FK_481dd5ca9643cfb10b49af78e6d"`,
    );

    await queryRunner.query(
      `ALTER TABLE "processing_jobs"
     DROP CONSTRAINT "FK_500d8109e53c11f99eb3833cc27"`,
    );

    await queryRunner.query(
      `DROP INDEX "public"."IDX_481dd5ca9643cfb10b49af78e6"`,
    );

    await queryRunner.query(`DROP TABLE "processing_job_history"`);

    await queryRunner.query(
      `DROP INDEX "public"."IDX_500d8109e53c11f99eb3833cc2"`,
    );

    await queryRunner.query(`DROP TABLE "processing_jobs"`);

    await queryRunner.query(`DROP TYPE "public"."processing_job_status"`);
  }
}
