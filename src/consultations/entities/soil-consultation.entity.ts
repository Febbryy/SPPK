import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { user } from '../../auth/entities/user.entity';
import {
  ConservationTech,
  FreshwaterSource,
  SoilAmendment,
  SoilTexture,
  SuitabilityLevel,
  TopographyType,
  WindIntensity,
} from '../enum/soil-consultation.enum';

@Entity('soil_consultations')
export class SoilConsultation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId: string | null;

  @ManyToOne(() => user, (u) => u.consultations, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: user;

  @Column({ name: 'land_name', type: 'varchar', length: 150 })
  landName: string;

  @Column({ type: 'varchar', length: 255 })
  location: string;

  @Column({ name: 'area_hectares', type: 'decimal', precision: 8, scale: 2 })
  areaHectares: number;

  @Column({ name: 'coastline_distance_meters', type: 'int' })
  coastlineDistanceMeters: number;

  @Column({ name: 'soil_texture', type: 'enum', enum: SoilTexture })
  soilTexture: SoilTexture;

  @Column({ name: 'freshwater_source', type: 'enum', enum: FreshwaterSource })
  freshwaterSource: FreshwaterSource;

  @Column({
    name: 'well_depth_meters',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  wellDepthMeters: number | null;

  @Column({ type: 'enum', enum: TopographyType })
  topography: TopographyType;

  @Column({ name: 'wind_intensity', type: 'enum', enum: WindIntensity })
  windIntensity: WindIntensity;

  @Column({
    name: 'soil_amendments',
    type: 'jsonb',
    default: () => "'[]'",
  })
  soilAmendments: SoilAmendment[];

  @Column({
    name: 'conservation_technologies',
    type: 'jsonb',
    default: () => "'[]'",
  })
  conservationTechnologies: ConservationTech[];

  @Column({ name: 'has_lab_data', type: 'boolean', default: false })
  hasLabData: boolean;

  @Column({
    name: 'chemical_properties',
    type: 'jsonb',
    nullable: true,
  })
  chemicalProperties: Record<string, any> | null;

  @Column({
    name: 'inference_mode',
    type: 'varchar',
    length: 50,
  })
  inferenceMode: string;

  @Column({
    name: 'suitability_level',
    type: 'enum',
    enum: SuitabilityLevel,
  })
  suitabilityLevel: SuitabilityLevel;

  @Column({ name: 'suitability_index', type: 'int' })
  suitabilityIndex: number;

  @Column({
    name: 'certainty_factor',
    type: 'decimal',
    precision: 4,
    scale: 2,
  })
  certaintyFactor: number;

  @Column({ name: 'diagnosis_summary', type: 'text' })
  diagnosisSummary: string;

  @Column({ name: 'limiting_factors', type: 'jsonb', default: () => "'[]'" })
  limitingFactors: Array<{
    parameter: string;
    detected_value: string;
    severity: string;
    impact: string;
  }>;

  @Column({ name: 'recommended_crops', type: 'jsonb', default: () => "'[]'" })
  recommendedCrops: Array<{
    crop_name: string;
    suitability_score: number;
    cultivation_notes: string;
  }>;

  @Column({ name: 'remediation_actions', type: 'jsonb', default: () => "'[]'" })
  remediationActions: string[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}