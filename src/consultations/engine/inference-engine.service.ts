import { Injectable } from '@nestjs/common';
import { CreateConsultationDto } from '../dto/create-consultation.dto';
import { Crop } from '../entities/crop.entity';
import { ExpertRule } from '../entities/expert-rule.entity';
import {
  ConservationTech,
  FreshwaterSource,
  SoilAmendment,
  SoilTexture,
  SuitabilityLevel,
  TopographyType,
  WindIntensity,
} from '../enum/soil-consultation.enum';

export interface DiagnosisOutput {
  inferenceMode: 'FULL_LAB_AND_FIELD' | 'FIELD_ONLY';
  suitabilityLevel: SuitabilityLevel;
  suitabilityLabel: string;
  suitabilityIndex: number;
  certaintyFactor: number;
  diagnosisSummary: string;
  limitingFactors: Array<{
    parameter: string;
    detected_value: string;
    severity: string;
    impact: string;
  }>;
  recommendedCrops: Array<{
    crop_name: string;
    suitability_score: number;
    cultivation_notes: string;
  }>;
  remediationActions: string[];
}

@Injectable()
export class InferenceEngineService {
  private readonly suitabilityMeta: Record<
    SuitabilityLevel,
    { index: number; label: string }
  > = {
    [SuitabilityLevel.HIGHLY_UNSUITABLE]: {
      index: 1,
      label: 'Sangat Tidak Cocok',
    },
    [SuitabilityLevel.NOT_RECOMMENDED]: {
      index: 2,
      label: 'Kurang Direkomendasikan',
    },
    [SuitabilityLevel.NEUTRAL]: {
      index: 3,
      label: 'Netral',
    },
    [SuitabilityLevel.MODERATELY_GOOD]: {
      index: 4,
      label: 'Cukup Baik',
    },
    [SuitabilityLevel.RECOMMENDED]: {
      index: 5,
      label: 'Direkomendasikan',
    },
    [SuitabilityLevel.HIGHLY_RECOMMENDED]: {
      index: 6,
      label: 'Sangat Direkomendasikan',
    },
  };

  evaluate(
    dto: CreateConsultationDto,
    rules: ExpertRule[],
    crops: Crop[],
  ): DiagnosisOutput {
    const hasLab = Boolean(dto.has_lab_data && dto.chemical_properties);
    const inferenceMode = hasLab ? 'FULL_LAB_AND_FIELD' : 'FIELD_ONLY';

    // 1. Evaluasi Aturan (Rule Matching) & Hitung Kombinasi Certainty Factor
    const triggeredRules = rules.filter((rule) =>
      this.isRuleMatched(rule.conditions, dto),
    );

    let combinedCf = 0;
    const remediationSet = new Set<string>();

    for (const rule of triggeredRules) {
      const cfExpert = Number(rule.cfExpert) || 0.7;
      combinedCf =
        combinedCf === 0
          ? cfExpert
          : combinedCf + cfExpert * (1 - combinedCf);

      if (rule.remediationAdvice) {
        remediationSet.add(rule.remediationAdvice);
      }
    }

    // Jika tidak ada aturan spesifik yang terpicu, beri keyakinan dasar
    if (combinedCf === 0) {
      combinedCf = hasLab ? 0.75 : 0.65;
    }

    // 2. Identifikasi Faktor Pembatas (Limiting Factors)
    const limitingFactors = this.detectLimitingFactors(dto);

    // 3. Kalkulasi Skor Indeks Kesesuaian (1 sampai 6)
    const suitabilityIndex = this.calculateSuitabilityIndex(dto);
    const suitabilityLevel = this.mapIndexToLevel(suitabilityIndex);
    const suitabilityLabel = this.suitabilityMeta[suitabilityLevel].label;

    // 4. Penyaringan & Pemeringkatan Rekomendasi Tanaman
    const recommendedCrops = this.rankRecommendedCrops(dto, crops);

    // 5. Susun Ringkasan Diagnosis
    const diagnosisSummary = this.buildSummary(
      suitabilityLabel,
      limitingFactors.length,
      dto,
      hasLab,
    );

    return {
      inferenceMode,
      suitabilityLevel,
      suitabilityLabel,
      suitabilityIndex,
      certaintyFactor: Number(combinedCf.toFixed(2)),
      diagnosisSummary,
      limitingFactors,
      recommendedCrops,
      remediationActions: Array.from(remediationSet),
    };
  }

  /**
   * Mengecek apakah fakta input pengguna memenuhi seluruh syarat di kolom JSON `conditions`
   */
  private isRuleMatched(
    conditions: Record<string, any>,
    dto: CreateConsultationDto,
  ): boolean {
    const phys = dto.physical_environment;
    const mgmt = dto.land_management;
    const chem = dto.has_lab_data ? dto.chemical_properties : null;

    // Pengecekan kondisi kimia (hanya jika data lab tersedia)
    if (conditions.ph_max !== undefined) {
      if (!chem || chem.ph_h2o == null || chem.ph_h2o > conditions.ph_max)
        return false;
    }
    if (conditions.ph_min !== undefined) {
      if (!chem || chem.ph_h2o == null || chem.ph_h2o < conditions.ph_min)
        return false;
    }
    if (conditions.salinity_min !== undefined) {
      if (
        !chem ||
        !chem.salinity ||
        chem.salinity.value < conditions.salinity_min
      )
        return false;
    }
    if (conditions.salinity_max !== undefined) {
      if (
        !chem ||
        !chem.salinity ||
        chem.salinity.value > conditions.salinity_max
      )
        return false;
    }
    if (conditions.sodium_min !== undefined) {
      if (
        !chem ||
        chem.sodium_na_me == null ||
        chem.sodium_na_me < conditions.sodium_min
      )
        return false;
    }
    if (conditions.nitrogen_max !== undefined) {
      const nVal = chem?.macronutrients?.nitrogen_n?.value;
      if (nVal == null || nVal >= conditions.nitrogen_max) return false;
    }

    // Pengecekan kondisi fisik & lingkungan
    if (
      conditions.soil_texture &&
      phys.soil_texture !== conditions.soil_texture
    ) {
      return false;
    }
    if (
      conditions.topography &&
      phys.topography !== conditions.topography
    ) {
      return false;
    }
    if (
      conditions.freshwater_source &&
      phys.freshwater_source !== conditions.freshwater_source
    ) {
      return false;
    }
    if (
      conditions.freshwater_in &&
      !conditions.freshwater_in.includes(phys.freshwater_source)
    ) {
      return false;
    }
    if (
      conditions.wind_intensity &&
      phys.wind_intensity !== conditions.wind_intensity
    ) {
      return false;
    }

    // Pengecekan riwayat pengelolaan & teknologi
    if (conditions.missing_amendments) {
      const hasAny = conditions.missing_amendments.some((item: SoilAmendment) =>
        mgmt.soil_amendments.includes(item),
      );
      if (hasAny) return false;
    }
    if (conditions.has_any_amendment) {
      const hasAny = conditions.has_any_amendment.some((item: SoilAmendment) =>
        mgmt.soil_amendments.includes(item),
      );
      if (!hasAny) return false;
    }
    if (conditions.missing_tech) {
      const hasAny = conditions.missing_tech.some((item: ConservationTech) =>
        mgmt.conservation_technologies.includes(item),
      );
      if (hasAny) return false;
    }
    if (conditions.has_any_tech) {
      const hasAny = conditions.has_any_tech.some((item: ConservationTech) =>
        mgmt.conservation_technologies.includes(item),
      );
      if (!hasAny) return false;
    }
    if (conditions.has_all_tech) {
      const hasAll = conditions.has_all_tech.every((item: ConservationTech) =>
        mgmt.conservation_technologies.includes(item),
      );
      if (!hasAll) return false;
    }

    return true;
  }

  /**
   * Menghitung skor 1 - 6 berdasarkan keseimbangan faktor pembatas & intervensi lahan
   */
  private calculateSuitabilityIndex(dto: CreateConsultationDto): number {
    let score = 3.0; // Titik awal: Netral

    const phys = dto.physical_environment;
    const mgmt = dto.land_management;
    const chem = dto.has_lab_data ? dto.chemical_properties : null;

    // Evaluasi Fisik
    if (phys.soil_texture === SoilTexture.COARSE_SAND) score -= 0.7;
    if (phys.freshwater_source === FreshwaterSource.ACTIVE_IRRIGATION) score += 0.8;
    else if (phys.freshwater_source === FreshwaterSource.SHALLOW_WELL) score += 0.4;
    else score -= 0.8;

    if (phys.topography === TopographyType.LOW_BASIN) score -= 0.5;
    if (phys.wind_intensity === WindIntensity.HIGH) score -= 0.4;
    if (phys.coastline_distance_meters < 200) score -= 0.4;

    // Evaluasi Kimia (Jika ada data lab)
    if (chem) {
      if (chem.ph_h2o != null) {
        if (chem.ph_h2o <= 5.14) score -= 0.8;
        else if (chem.ph_h2o >= 5.9 && chem.ph_h2o <= 6.5) score += 0.6;
      }

      if (chem.salinity?.value != null) {
        if (chem.salinity.value > 250) score -= 1.2;
        else if (chem.salinity.value >= 128) score -= 0.7;
        else score += 0.5;
      }

      if (chem.sodium_na_me != null && chem.sodium_na_me >= 2.99) {
        score -= 0.5;
      }
    }

    // Evaluasi Intervensi Pengelolaan (Faktor Koreksi Positif)
    const activeAmendments = mgmt.soil_amendments.filter(
      (a) => a !== SoilAmendment.NONE,
    );
    const activeTechs = mgmt.conservation_technologies.filter(
      (t) => t !== ConservationTech.NONE,
    );

    score += activeAmendments.length * 0.55;
    score += activeTechs.length * 0.45;

    // Bulatkan dan batasi dalam rentang 1..6
    return Math.max(1, Math.min(6, Math.round(score)));
  }

  private mapIndexToLevel(index: number): SuitabilityLevel {
    switch (index) {
      case 1:
        return SuitabilityLevel.HIGHLY_UNSUITABLE;
      case 2:
        return SuitabilityLevel.NOT_RECOMMENDED;
      case 3:
        return SuitabilityLevel.NEUTRAL;
      case 4:
        return SuitabilityLevel.MODERATELY_GOOD;
      case 5:
        return SuitabilityLevel.RECOMMENDED;
      case 6:
      default:
        return SuitabilityLevel.HIGHLY_RECOMMENDED;
    }
  }

  private detectLimitingFactors(dto: CreateConsultationDto) {
    const factors: Array<{
      parameter: string;
      detected_value: string;
      severity: string;
      impact: string;
    }> = [];

    const phys = dto.physical_environment;
    const chem = dto.has_lab_data ? dto.chemical_properties : null;

    if (chem?.salinity?.value != null && chem.salinity.value >= 128) {
      factors.push({
        parameter: 'SALINITY',
        detected_value: `${chem.salinity.value} ${chem.salinity.unit}`,
        severity: chem.salinity.value > 250 ? 'HIGH' : 'MODERATE',
        impact:
          'Menghambat penyerapan air melalui osmosis dan menurunkan laju fotosintesis tanaman.',
      });
    }

    if (chem?.ph_h2o != null && chem.ph_h2o <= 5.4) {
      factors.push({
        parameter: 'PH_H2O',
        detected_value: `${chem.ph_h2o}`,
        severity: chem.ph_h2o <= 5.14 ? 'HIGH' : 'MODERATE',
        impact:
          'Tanah bereaksi masam sehingga ketersediaan unsur Fosfor (P) terhambat dan berpotensi meracuni akar.',
      });
    }

    if (chem?.sodium_na_me != null && chem.sodium_na_me >= 2.99) {
      factors.push({
        parameter: 'SODIUM_NA',
        detected_value: `${chem.sodium_na_me} me/100g`,
        severity: 'HIGH',
        impact:
          'Kelebihan kation Na+ merusak struktur pori tanah dan menekan penyerapan air.',
      });
    }

    if (phys.soil_texture === SoilTexture.COARSE_SAND) {
      factors.push({
        parameter: 'SOIL_TEXTURE',
        detected_value: 'Pasir Kasar / Lepas (Regosol)',
        severity: 'MODERATE',
        impact:
          'Daya menahan air dan unsur hara rendah akibat permeabilitas yang sangat cepat.',
      });
    }

    if (phys.freshwater_source === FreshwaterSource.RAINFED) {
      factors.push({
        parameter: 'FRESHWATER_SOURCE',
        detected_value: 'Tadah Hujan / Minim Irigasi',
        severity: 'HIGH',
        impact:
          'Tanaman rentan kekeringan saat musim kemarau dan sulit melakukan pencucian garam.',
      });
    }

    return factors;
  }

  private rankRecommendedCrops(dto: CreateConsultationDto, crops: Crop[]) {
    const chem = dto.has_lab_data ? dto.chemical_properties : null;
    const mgmt = dto.land_management;
    const phys = dto.physical_environment;

    const scoredCrops = crops.map((crop) => {
      let score = 0.65;

      // Kecocokan pH
      if (chem?.ph_h2o != null) {
        if (chem.ph_h2o >= Number(crop.minPh) && chem.ph_h2o <= Number(crop.maxPh)) {
          score += 0.15;
        } else {
          score -= 0.15;
        }
      }

      // Kecocokan Salinitas
      if (chem?.salinity?.value != null) {
        if (chem.salinity.value <= Number(crop.maxSalinityPpt)) {
          score += 0.12;
        } else {
          score -= 0.2;
        }
      }

      // Bonus kecocokan spesifik berdasarkan jenis komoditas & intervensi dari jurnal
      const lowerName = crop.name.toLowerCase();
      if (
        lowerName.includes('padi') &&
        phys.soil_texture === SoilTexture.CLAY_PADDY
      ) {
        score += 0.15;
      }
      if (
        lowerName.includes('buah naga') &&
        phys.soil_texture === SoilTexture.COARSE_SAND &&
        mgmt.soil_amendments.includes(SoilAmendment.CLAY_MUD)
      ) {
        score += 0.18;
      }
      if (
        lowerName.includes('bawang merah') &&
        mgmt.conservation_technologies.includes(ConservationTech.RAISED_BEDS)
      ) {
        score += 0.18;
      }
      if (
        lowerName.includes('kacang hijau') &&
        mgmt.conservation_technologies.includes(ConservationTech.ORGANIC_MULCH)
      ) {
        score += 0.18;
      }
      if (
        crop.category.toLowerCase().includes('pelindung') &&
        phys.wind_intensity === WindIntensity.HIGH
      ) {
        score += 0.2;
      }

      return {
        crop_name: crop.name,
        suitability_score: Number(Math.max(0.1, Math.min(0.98, score)).toFixed(2)),
        cultivation_notes: crop.cultivationNotes,
      };
    });

    // Urutkan dari skor kecocokan tertinggi dan ambil 4 terbaik
    return scoredCrops
      .sort((a, b) => b.suitability_score - a.suitability_score)
      .slice(0, 4);
  }

  private buildSummary(
    suitabilityLabel: string,
    limitingCount: number,
    dto: CreateConsultationDto,
    hasLab: boolean,
  ): string {
    const modeNote = hasLab
      ? 'berdasarkan kombinasi analisis kimia laboratorium dan observasi lapangan'
      : 'berdasarkan estimasi kondisi fisik dan pengelolaan lapangan';

    if (limitingCount === 0) {
      return `Lahan dinilai "${suitabilityLabel}" ${modeNote}. Kondisi lingkungan dan pengelolaan lahan sudah mendukung budidaya pertanian pesisir.`;
    }

    return `Lahan dinilai "${suitabilityLabel}" ${modeNote}. Terdeteksi ${limitingCount} faktor pembatas utama yang perlu ditangani melalui pembenah tanah dan pemilihan komoditas adaptif.`;
  }
}