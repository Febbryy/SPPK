import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { user } from '../auth/entities/user.entity';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';
import { InferenceEngineService } from './engine/inference-engine.service';
import { Crop } from './entities/crop.entity';
import { ExpertRule } from './entities/expert-rule.entity';
import { SoilConsultation } from './entities/soil-consultation.entity';

@Injectable()
export class ConsultationsService {
  constructor(
    @InjectRepository(SoilConsultation)
    private readonly consultationRepo: Repository<SoilConsultation>,
    @InjectRepository(user)
    private readonly userRepo: Repository<user>,
    @InjectRepository(ExpertRule)
    private readonly ruleRepo: Repository<ExpertRule>,
    @InjectRepository(Crop)
    private readonly cropRepo: Repository<Crop>,
    private readonly inferenceEngine: InferenceEngineService,
  ) {}

  // CREATE: Simpan diagnosis & ikat langsung ke user_id via Foreign Key
  async diagnose(dto: CreateConsultationDto, userId: string) {
    const owner = await this.userRepo.findOne({ where: { id: userId } });
    if (!owner) {
      throw new NotFoundException('Akun pengguna tidak ditemukan.');
    }

    const rules = await this.ruleRepo.find({ where: { isActive: true } });
    const crops = await this.cropRepo.find();
    const result = this.inferenceEngine.evaluate(dto, rules, crops);

    const newConsultation = this.consultationRepo.create({
      userId: owner.id,
      user: owner,
      landName: dto.land_identity.land_name,
      location: dto.land_identity.location,
      areaHectares: dto.land_identity.area_hectares,
      coastlineDistanceMeters: dto.physical_environment.coastline_distance_meters,
      soilTexture: dto.physical_environment.soil_texture,
      freshwaterSource: dto.physical_environment.freshwater_source,
      wellDepthMeters: dto.physical_environment.well_depth_meters ?? null,
      topography: dto.physical_environment.topography,
      windIntensity: dto.physical_environment.wind_intensity,
      soilAmendments: dto.land_management.soil_amendments,
      conservationTechnologies: dto.land_management.conservation_technologies,
      hasLabData: dto.has_lab_data,
      chemicalProperties: dto.has_lab_data
        ? (dto.chemical_properties ?? null)
        : null,
      inferenceMode: result.inferenceMode,
      suitabilityLevel: result.suitabilityLevel,
      suitabilityIndex: result.suitabilityIndex,
      certaintyFactor: result.certaintyFactor,
      diagnosisSummary: result.diagnosisSummary,
      limitingFactors: result.limitingFactors,
      recommendedCrops: result.recommendedCrops,
      remediationActions: result.remediationActions,
    });

    const saved = await this.consultationRepo.save(newConsultation);
    return this.formatResponse(saved, result.suitabilityLabel);
  }

  // READ (History): Ambil semua riwayat milik user melalui relasi Foreign Key
  async findAllByUser(userId: string) {
    const userWithHistory = await this.userRepo.findOne({
      where: { id: userId },
      relations: {
        consultations: true,
      },
      order: {
        consultations: {
          createdAt: 'DESC',
        },
      },
    });

    if (!userWithHistory) {
      throw new NotFoundException('Pengguna tidak ditemukan.');
    }

    return {
      status: 'success',
      owner: {
        id: userWithHistory.id,
        name: userWithHistory.name,
        email: userWithHistory.email,
      },
      total: userWithHistory.consultations.length,
      data: userWithHistory.consultations,
    };
  }

  // READ (Detail): Ambil 1 riwayat spesifik yang terikat dengan userId
  async findOneByUser(id: string, userId: string) {
    const record = await this.consultationRepo.findOne({
      where: {
        id,
        user: { id: userId },
      },
      relations: {
        user: true,
      },
    });

    if (!record) {
      throw new NotFoundException(
        'Riwayat konsultasi tidak ditemukan atau bukan milik akun Anda.',
      );
    }

    return {
      status: 'success',
      data: record,
    };
  }

  // UPDATE & RE-DIAGNOSE: Hitung ulang skor berdasarkan perubahan input lahan
  async updateAndRediagnose(
    id: string,
    dto: UpdateConsultationDto,
    userId: string,
  ) {
    const { data: existing } = await this.findOneByUser(id, userId);

    const mergedDto: CreateConsultationDto = {
      land_identity: {
        land_name: dto.land_identity?.land_name ?? existing.landName,
        location: dto.land_identity?.location ?? existing.location,
        area_hectares:
          dto.land_identity?.area_hectares ?? Number(existing.areaHectares),
      },
      physical_environment: {
        coastline_distance_meters:
          dto.physical_environment?.coastline_distance_meters ??
          existing.coastlineDistanceMeters,
        soil_texture:
          dto.physical_environment?.soil_texture ?? existing.soilTexture,
        freshwater_source:
          dto.physical_environment?.freshwater_source ??
          existing.freshwaterSource,
        well_depth_meters:
          dto.physical_environment?.well_depth_meters ??
          (existing.wellDepthMeters ? Number(existing.wellDepthMeters) : undefined),
        topography: dto.physical_environment?.topography ?? existing.topography,
        wind_intensity:
          dto.physical_environment?.wind_intensity ?? existing.windIntensity,
      },
      land_management: {
        soil_amendments:
          dto.land_management?.soil_amendments ?? existing.soilAmendments,
        conservation_technologies:
          dto.land_management?.conservation_technologies ??
          existing.conservationTechnologies,
      },
      has_lab_data: dto.has_lab_data ?? existing.hasLabData,
      chemical_properties:
        dto.chemical_properties !== undefined
          ? dto.chemical_properties
          : existing.chemicalProperties,
    };

    const rules = await this.ruleRepo.find({ where: { isActive: true } });
    const crops = await this.cropRepo.find();
    const newResult = this.inferenceEngine.evaluate(mergedDto, rules, crops);

    Object.assign(existing, {
      landName: mergedDto.land_identity.land_name,
      location: mergedDto.land_identity.location,
      areaHectares: mergedDto.land_identity.area_hectares,
      coastlineDistanceMeters:
        mergedDto.physical_environment.coastline_distance_meters,
      soilTexture: mergedDto.physical_environment.soil_texture,
      freshwaterSource: mergedDto.physical_environment.freshwater_source,
      wellDepthMeters: mergedDto.physical_environment.well_depth_meters ?? null,
      topography: mergedDto.physical_environment.topography,
      windIntensity: mergedDto.physical_environment.wind_intensity,
      soilAmendments: mergedDto.land_management.soil_amendments,
      conservationTechnologies:
        mergedDto.land_management.conservation_technologies,
      hasLabData: mergedDto.has_lab_data,
      chemicalProperties: mergedDto.has_lab_data
        ? (mergedDto.chemical_properties ?? null)
        : null,
      inferenceMode: newResult.inferenceMode,
      suitabilityLevel: newResult.suitabilityLevel,
      suitabilityIndex: newResult.suitabilityIndex,
      certaintyFactor: newResult.certaintyFactor,
      diagnosisSummary: newResult.diagnosisSummary,
      limitingFactors: newResult.limitingFactors,
      recommendedCrops: newResult.recommendedCrops,
      remediationActions: newResult.remediationActions,
    });

    const updated = await this.consultationRepo.save(existing);
    return this.formatResponse(updated, newResult.suitabilityLabel);
  }

  // DELETE: Hapus riwayat berdasarkan ID dan kepemilikan user_id
  async removeByUser(id: string, userId: string) {
    const result = await this.consultationRepo.delete({
      id,
      user: { id: userId },
    });

    if (result.affected === 0) {
      throw new NotFoundException(
        'Riwayat konsultasi tidak ditemukan atau bukan milik akun Anda.',
      );
    }

    return {
      status: 'success',
      message: 'Riwayat konsultasi berhasil dihapus.',
    };
  }

  private formatResponse(record: SoilConsultation, label?: string) {
    return {
      status: 'success',
      data: {
        consultation_id: record.id,
        user_id: record.userId,
        land_name: record.landName,
        location: record.location,
        inference_mode: record.inferenceMode,
        suitability_result: {
          code: record.suitabilityLevel,
          label: label ?? record.suitabilityLevel,
          level_index: record.suitabilityIndex,
          certainty_factor: Number(record.certaintyFactor),
          summary: record.diagnosisSummary,
        },
        limiting_factors: record.limitingFactors,
        recommended_crops: record.recommendedCrops,
        remediation_actions: record.remediationActions,
        created_at: record.createdAt,
        updated_at: record.updatedAt,
      },
    };
  }
}