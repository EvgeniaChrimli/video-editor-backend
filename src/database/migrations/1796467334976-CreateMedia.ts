import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMedia1796467334976 implements MigrationInterface {
    name = 'CreateMedia1796467334976'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "media" ("id" uuid NOT NULL, "project_id" uuid NOT NULL, "original_name" character varying(255) NOT NULL, "mime_type" character varying(100) NOT NULL, "size" integer NOT NULL, "storage_key" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f4e0fcac36e050de337b670d8bd" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_3b04975a9ded3f70ba7ae97101" ON "media"  ("project_id") `);
        await queryRunner.query(`ALTER TABLE "media" ADD CONSTRAINT "FK_3b04975a9ded3f70ba7ae971019" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "media" DROP CONSTRAINT "FK_3b04975a9ded3f70ba7ae971019"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3b04975a9ded3f70ba7ae97101"`);
        await queryRunner.query(`DROP TABLE "media"`);
    }

}
