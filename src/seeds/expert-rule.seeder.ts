import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpertRule } from '../consultations/entities/expert-rule.entity';
import {
  ConservationTech,
  FreshwaterSource,
  SoilAmendment,
  SoilTexture,
  SuitabilityLevel,
  TopographyType,
  WindIntensity,
} from '../consultations/enum/soil-consultation.enum';

@Injectable()
export class ExpertRuleSeeder implements OnModuleInit {
  private readonly logger = new Logger(ExpertRuleSeeder.name);

  constructor(
    @InjectRepository(ExpertRule)
    private readonly expertRuleRepository: Repository<ExpertRule>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    const count = await this.expertRuleRepository.count();
    if (count > 0) {
      return; // Lewati jika data aturan sudah ada
    }

    const rules: Partial<ExpertRule>[] = [
      {
        ruleCode: 'R01',
        description: 'Tanah bereaksi masam (pH <= 5.14) menghambat ketersediaan hara Fosfor & meracuni akar',
        conditions: {
          ph_max: 5.14,
        },
        targetSuitability: SuitabilityLevel.NOT_RECOMMENDED,
        cfExpert: 0.85,
        remediationAdvice:
          'Tambahkan kapur pertanian/dolomit dan bahan organik untuk menaikkan pH tanah mendekati 5.9 - 6.5.',
        isActive: true,
      },
      {
        ruleCode: 'R02',
        description: 'Salinitas sangat tinggi (> 250 ppt) memicu tekanan osmotik berlebih dan menghambat penyerapan air',
        conditions: {
          salinity_min: 250,
        },
        targetSuitability: SuitabilityLevel.HIGHLY_UNSUITABLE,
        cfExpert: 0.90,
        remediationAdvice:
          'Lakukan pencucian garam menggunakan air tawar, terapkan mulsa, dan pilih varietas tanaman toleran salin.',
        isActive: true,
      },
      {
        ruleCode: 'R03',
        description: 'Salinitas tinggi (128 - 250 ppt) menurunkan laju fotosintesis dan pertumbuhan vegetatif',
        conditions: {
          salinity_min: 128,
          salinity_max: 250,
        },
        targetSuitability: SuitabilityLevel.NOT_RECOMMENDED,
        cfExpert: 0.80,
        remediationAdvice:
          'Gunakan kompos/jerami serta dolomit untuk menekan cekaman salinitas pada perakaran.',
        isActive: true,
      },
      {
        ruleCode: 'R04',
        description: 'Kadar Natrium (Na) sangat tinggi (>= 2.99 me/100g) merusak agregat tanah dan memicu toksisitas',
        conditions: {
          sodium_min: 2.99,
        },
        targetSuitability: SuitabilityLevel.NOT_RECOMMENDED,
        cfExpert: 0.80,
        remediationAdvice:
          'Terapkan irigasi efisien, penambahan bahan organik (15-20 ton/ha), dan rotasi tanaman sesuai toleransi.',
        isActive: true,
      },
      {
        ruleCode: 'R05',
        description: 'Kekahatan Nitrogen (N < 0.09%) menghambat pembentukan klorofil dan pertumbuhan daun',
        conditions: {
          nitrogen_max: 0.09,
        },
        targetSuitability: SuitabilityLevel.NOT_RECOMMENDED,
        cfExpert: 0.75,
        remediationAdvice:
          'Berikan pupuk kandang/kompos secara bertahap dan kembalikan sisa panen/jerami ke lahan.',
        isActive: true,
      },
      {
        ruleCode: 'R06',
        description: 'Lahan pasir lepas (regosol) tanpa pembenah tanah memiliki daya ikat air dan hara sangat rendah',
        conditions: {
          soil_texture: SoilTexture.COARSE_SAND,
          missing_amendments: [SoilAmendment.ORGANIC_MANURE, SoilAmendment.CLAY_MUD],
        },
        targetSuitability: SuitabilityLevel.HIGHLY_UNSUITABLE,
        cfExpert: 0.85,
        remediationAdvice:
          'Campurkan tanah lempung/lumpur sungai dan pupuk kandang (15-20 ton/ha) untuk meningkatkan koloid dan daya simpan air.',
        isActive: true,
      },
      {
        ruleCode: 'R07',
        description: 'Topografi cekungan rendah dekat pantai tanpa sumber air tawar rawan intrusi air laut',
        conditions: {
          topography: TopographyType.LOW_BASIN,
          freshwater_source: FreshwaterSource.RAINFED,
        },
        targetSuitability: SuitabilityLevel.HIGHLY_UNSUITABLE,
        cfExpert: 0.85,
        remediationAdvice:
          'Bangun tanggul penahan pasang surut, gunakan sistem bedengan tinggi, dan hindari eksploitasi air tanah berlebih.',
        isActive: true,
      },
      {
        ruleCode: 'R08',
        description: 'Lahan pasir pantai memiliki akses sumur dangkal (<= 7m) namun belum memakai mulsa',
        conditions: {
          soil_texture: SoilTexture.COARSE_SAND,
          freshwater_source: FreshwaterSource.SHALLOW_WELL,
          missing_tech: [ConservationTech.ORGANIC_MULCH, ConservationTech.PLASTIC_MULCH],
        },
        targetSuitability: SuitabilityLevel.NEUTRAL,
        cfExpert: 0.75,
        remediationAdvice:
          'Pasang mulsa jerami atau mulsa plastik cekung untuk mengurangi penguapan (evapotranspirasi) air siraman.',
        isActive: true,
      },
      {
        ruleCode: 'R09',
        description: 'Lahan marginal telah mendapatkan pembenah tanah organik atau kapur dolomit',
        conditions: {
          has_any_amendment: [SoilAmendment.ORGANIC_MANURE, SoilAmendment.DOLOMITE_LIME],
        },
        targetSuitability: SuitabilityLevel.MODERATELY_GOOD,
        cfExpert: 0.80,
        remediationAdvice:
          'Lanjutkan pemupukan berimbang dan tambahkan mulsa permukaan untuk menjaga kelembaban tanah.',
        isActive: true,
      },
      {
        ruleCode: 'R10',
        description: 'Lahan terkelola dengan pembenah tanah lempung/organik, mulsa, dan sumber air tawar memadai',
        conditions: {
          has_any_amendment: [SoilAmendment.ORGANIC_MANURE, SoilAmendment.CLAY_MUD],
          has_any_tech: [ConservationTech.ORGANIC_MULCH, ConservationTech.PLASTIC_MULCH, ConservationTech.RAISED_BEDS],
          freshwater_in: [FreshwaterSource.ACTIVE_IRRIGATION, FreshwaterSource.SHALLOW_WELL],
        },
        targetSuitability: SuitabilityLevel.RECOMMENDED,
        cfExpert: 0.88,
        remediationAdvice:
          'Pertahankan siklus pemupukan organik dan pantau salinitas air irigasi secara berkala saat musim kemarau.',
        isActive: true,
      },
      {
        ruleCode: 'R11',
        description: 'Terpaan angin pantai kencang tanpa pelindung merusak tanaman secara mekanis dan memicu erosi pasir',
        conditions: {
          wind_intensity: WindIntensity.HIGH,
          missing_tech: [ConservationTech.WINDBREAKER],
        },
        targetSuitability: SuitabilityLevel.NOT_RECOMMENDED,
        cfExpert: 0.80,
        remediationAdvice:
          'Tanam pemecah angin (windbreaker) permanen seperti cemara laut, kelapa, lamtoro, atau pasang pagar anyaman sementara.',
        isActive: true,
      },
      {
        ruleCode: 'R12',
        description: 'Lahan optimal dengan pembenah tanah lengkap, konservasi air, dan pelindung pemecah angin',
        conditions: {
          ph_min: 5.9,
          salinity_max: 128,
          has_all_tech: [ConservationTech.WINDBREAKER],
          has_any_tech: [ConservationTech.ORGANIC_MULCH, ConservationTech.PLASTIC_MULCH, ConservationTech.IMPERVIOUS_LAYER],
          has_any_amendment: [SoilAmendment.ORGANIC_MANURE, SoilAmendment.CLAY_MUD],
        },
        targetSuitability: SuitabilityLevel.HIGHLY_RECOMMENDED,
        cfExpert: 0.95,
        remediationAdvice:
          'Kondisi lahan sangat ideal; terapkan rotasi tanaman dan sistem lorong (alley cropping) untuk keberlanjutan hara.',
        isActive: true,
      },
    ];

    await this.expertRuleRepository.save(rules);
    this.logger.log(`Berhasil mengisi ${rules.length} aturan sistem pakar ke database.`);
  }
}