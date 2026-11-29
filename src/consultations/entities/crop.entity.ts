import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('crops')
export class Crop {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  name: string;

  @Column({ name: 'scientific_name', type: 'varchar', length: 150, nullable: true })
  scientificName: string | null;

  @Column({ type: 'varchar', length: 80 })
  category: string; // Contoh: 'Pangan', 'Hortikultura', 'Buah', 'Pelindung/Windbreaker'

  @Column({ name: 'min_ph', type: 'decimal', precision: 4, scale: 2, default: 5.0 })
  minPh: number;

  @Column({ name: 'max_ph', type: 'decimal', precision: 4, scale: 2, default: 7.0 })
  maxPh: number;

  @Column({ name: 'max_salinity_ppt', type: 'decimal', precision: 8, scale: 2, default: 250.0 })
  maxSalinityPpt: number;

  @Column({ name: 'cultivation_notes', type: 'text' })
  cultivationNotes: string;

  @Column({ name: 'required_interventions', type: 'jsonb', default: () => "'[]'" })
  requiredInterventions: string[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}