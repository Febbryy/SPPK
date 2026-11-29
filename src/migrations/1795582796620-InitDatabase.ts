import { MigrationInterface, QueryRunner } from "typeorm";

export class InitDatabase1795582796620 implements MigrationInterface {
    name = 'InitDatabase1795582796620'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "crops" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(120) NOT NULL, "scientific_name" character varying(150), "category" character varying(80) NOT NULL, "min_ph" numeric(4,2) NOT NULL DEFAULT '5', "max_ph" numeric(4,2) NOT NULL DEFAULT '7', "max_salinity_ppt" numeric(8,2) NOT NULL DEFAULT '250', "cultivation_notes" text NOT NULL, "required_interventions" jsonb NOT NULL DEFAULT '[]', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_33e6399d4c7cedd12806d5d4dd7" UNIQUE ("name"), CONSTRAINT "PK_098dbeb7c803dc7c08a7f02b805" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."expert_rules_target_suitability_enum" AS ENUM('HIGHLY_UNSUITABLE', 'NOT_RECOMMENDED', 'NEUTRAL', 'MODERATELY_GOOD', 'RECOMMENDED', 'HIGHLY_RECOMMENDED')`);
        await queryRunner.query(`CREATE TABLE "expert_rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "rule_code" character varying(20) NOT NULL, "description" character varying(255) NOT NULL, "conditions" jsonb NOT NULL, "target_suitability" "public"."expert_rules_target_suitability_enum", "cf_expert" numeric(3,2) NOT NULL, "remediation_advice" text, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_2ffd3762b3618a01f87adebdd44" UNIQUE ("rule_code"), CONSTRAINT "PK_5b1e9bbddc2d743ae94f50a348d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."soil_consultations_soil_texture_enum" AS ENUM('COARSE_SAND', 'SANDY_LOAM', 'CLAY_PADDY')`);
        await queryRunner.query(`CREATE TYPE "public"."soil_consultations_freshwater_source_enum" AS ENUM('ACTIVE_IRRIGATION', 'SHALLOW_WELL', 'RAINFED')`);
        await queryRunner.query(`CREATE TYPE "public"."soil_consultations_topography_enum" AS ENUM('LOW_BASIN', 'FLAT', 'ELEVATED')`);
        await queryRunner.query(`CREATE TYPE "public"."soil_consultations_wind_intensity_enum" AS ENUM('LOW', 'MODERATE', 'HIGH')`);
        await queryRunner.query(`CREATE TYPE "public"."soil_consultations_suitability_level_enum" AS ENUM('HIGHLY_UNSUITABLE', 'NOT_RECOMMENDED', 'NEUTRAL', 'MODERATELY_GOOD', 'RECOMMENDED', 'HIGHLY_RECOMMENDED')`);
        await queryRunner.query(`CREATE TABLE "soil_consultations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid, "land_name" character varying(150) NOT NULL, "location" character varying(255) NOT NULL, "area_hectares" numeric(8,2) NOT NULL, "coastline_distance_meters" integer NOT NULL, "soil_texture" "public"."soil_consultations_soil_texture_enum" NOT NULL, "freshwater_source" "public"."soil_consultations_freshwater_source_enum" NOT NULL, "well_depth_meters" numeric(5,2), "topography" "public"."soil_consultations_topography_enum" NOT NULL, "wind_intensity" "public"."soil_consultations_wind_intensity_enum" NOT NULL, "soil_amendments" jsonb NOT NULL DEFAULT '[]', "conservation_technologies" jsonb NOT NULL DEFAULT '[]', "has_lab_data" boolean NOT NULL DEFAULT false, "chemical_properties" jsonb, "inference_mode" character varying(50) NOT NULL, "suitability_level" "public"."soil_consultations_suitability_level_enum" NOT NULL, "suitability_index" integer NOT NULL, "certainty_factor" numeric(4,2) NOT NULL, "diagnosis_summary" text NOT NULL, "limiting_factors" jsonb NOT NULL DEFAULT '[]', "recommended_crops" jsonb NOT NULL DEFAULT '[]', "remediation_actions" jsonb NOT NULL DEFAULT '[]', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_feff32ca6ef5a1d6f387cb7b6e9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "soil_consultations" ADD CONSTRAINT "FK_a92563a783c9d396f59571c943a" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "soil_consultations" DROP CONSTRAINT "FK_a92563a783c9d396f59571c943a"`);
        await queryRunner.query(`DROP TABLE "soil_consultations"`);
        await queryRunner.query(`DROP TYPE "public"."soil_consultations_suitability_level_enum"`);
        await queryRunner.query(`DROP TYPE "public"."soil_consultations_wind_intensity_enum"`);
        await queryRunner.query(`DROP TYPE "public"."soil_consultations_topography_enum"`);
        await queryRunner.query(`DROP TYPE "public"."soil_consultations_freshwater_source_enum"`);
        await queryRunner.query(`DROP TYPE "public"."soil_consultations_soil_texture_enum"`);
        await queryRunner.query(`DROP TABLE "expert_rules"`);
        await queryRunner.query(`DROP TYPE "public"."expert_rules_target_suitability_enum"`);
        await queryRunner.query(`DROP TABLE "crops"`);
    }

}
