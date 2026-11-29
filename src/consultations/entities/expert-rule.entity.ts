import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SuitabilityLevel } from '../enum/soil-consultation.enum';

@Entity('expert_rules')
export class ExpertRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'rule_code', type: 'varchar', length: 20, unique: true })
  ruleCode: string; // Contoh: 'R01', 'R02'

  @Column({ type: 'varchar', length: 255 })
  description: string;

  // Kondisi IF dalam bentuk struktur JSON (misal: { "ph_max": 5.14, "salinity_min": 250 })
  @Column({ type: 'jsonb' })
  conditions: Record<string, any>;

  // Kesimpulan THEN
  @Column({
    name: 'target_suitability',
    type: 'enum',
    enum: SuitabilityLevel,
    nullable: true,
  })
  targetSuitability: SuitabilityLevel | null;

  // Nilai keyakinan pakar (0.00 sampai 1.00)
  @Column({ name: 'cf_expert', type: 'decimal', precision: 3, scale: 2 })
  cfExpert: number;

  @Column({ name: 'remediation_advice', type: 'text', nullable: true })
  remediationAdvice: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}