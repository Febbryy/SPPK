import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Crop } from '../consultations/entities/crop.entity';
import {
  ConservationTech,
  SoilAmendment,
} from '../consultations/enum/soil-consultation.enum';

@Injectable()
export class CropSeeder implements OnModuleInit {
  private readonly logger = new Logger(CropSeeder.name);

  constructor(
    @InjectRepository(Crop)
    private readonly cropRepository: Repository<Crop>,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    const count = await this.cropRepository.count();
    if (count > 0) {
      return; // Lewati jika master data tanaman sudah terisi
    }

    const crops: Partial<Crop>[] = [
      {
        name: 'Padi Sawah Toleran Salin',
        scientificName: 'Oryza sativa L.',
        category: 'Pangan',
        minPh: 5.0,
        maxPh: 6.5,
        maxSalinityPpt: 250.0,
        cultivationNotes:
          'Wajib menambahkan bahan organik (kompos/jerami padi yang tidak dibakar) serta kapur dolomit untuk menetralkan kemasaman (pH < 5.5) dan menekan dampak salinitas.',
        requiredInterventions: [
          SoilAmendment.ORGANIC_MANURE,
          SoilAmendment.DOLOMITE_LIME,
        ],
      },
      {
        name: 'Buah Naga',
        scientificName: 'Hylocereus undatus',
        category: 'Buah',
        minPh: 5.5,
        maxPh: 6.5,
        maxSalinityPpt: 150.0,
        cultivationNotes:
          'Cocok untuk lahan pasir pantai (>95% pasir) dengan syarat media tanam dicampur tanah lempung dan pupuk kandang (perbandingan 1:1). Penyiraman rutin secukupnya dan hindari genangan agar batang tidak busuk.',
        requiredInterventions: [
          SoilAmendment.CLAY_MUD,
          SoilAmendment.ORGANIC_MANURE,
        ],
      },
      {
        name: 'Bawang Merah & Mentimun (Tumpang Sari)',
        scientificName: 'Allium cepa L. & Cucumis sativus',
        category: 'Hortikultura',
        minPh: 5.5,
        maxPh: 6.5,
        maxSalinityPpt: 160.0,
        cultivationNotes:
          'Gunakan sistem bedengan (lebar 1m, tinggi 30 cm), taburi pupuk organik 5 kg/bedeng, jarak tanam 20-25 cm, serta pengairan rutin di sela bedengan.',
        requiredInterventions: [
          ConservationTech.RAISED_BEDS,
          SoilAmendment.ORGANIC_MANURE,
        ],
      },
      {
        name: 'Kacang Hijau (Varietas Vima-1 & Murai)',
        scientificName: 'Vigna radiata L.',
        category: 'Palawija',
        minPh: 5.5,
        maxPh: 6.5,
        maxSalinityPpt: 180.0,
        cultivationNotes:
          'Gunakan varietas Vima-1 atau Murai yang terbukti responsif di lahan pasir pantai dengan wajib memasang mulsa organik (jerami padi/pangkasan tanaman) untuk menjaga lengas tanah.',
        requiredInterventions: [ConservationTech.ORGANIC_MULCH],
      },
      {
        name: 'Jagung',
        scientificName: 'Zea mays L.',
        category: 'Pangan',
        minPh: 5.5,
        maxPh: 6.5,
        maxSalinityPpt: 170.0,
        cultivationNotes:
          'Terapkan mulsa organik (gliricidia/jerami padi 20-30 ton/ha) untuk mengurangi penguapan air serta pemupukan berimbang Urea, SP-36, dan KCl.',
        requiredInterventions: [
          ConservationTech.ORGANIC_MULCH,
          SoilAmendment.ORGANIC_MANURE,
        ],
      },
      {
        name: 'Caisin (Sayuran Daun)',
        scientificName: 'Brassica rapa var. parachinensis',
        category: 'Hortikultura',
        minPh: 5.5,
        maxPh: 6.5,
        maxSalinityPpt: 150.0,
        cultivationNotes:
          'Berikan bahan organik dan pemupukan Nitrogen (Urea 120-160 kg/ha) secara bertahap (3-4 kali dalam satu siklus tanam) untuk mencegah pencucian hara di tanah berpasir.',
        requiredInterventions: [SoilAmendment.ORGANIC_MANURE],
      },
      {
        name: 'Cemara Laut, Kelapa & Lamtoro (Pelindung)',
        scientificName: 'Casuarina equisetifolia & Cocos nucifera',
        category: 'Pelindung / Windbreaker',
        minPh: 5.0,
        maxPh: 7.0,
        maxSalinityPpt: 350.0,
        cultivationNotes:
          'Sangat toleran terhadap terpaan angin garam dan salinitas tinggi. Tanam di batas lahan sebagai pemecah angin (windbreaker) permanen atau dalam sistem lorong (alley cropping).',
        requiredInterventions: [ConservationTech.WINDBREAKER],
      },
    ];

    await this.cropRepository.save(crops);
    this.logger.log(`Berhasil mengisi ${crops.length} data master tanaman ke database.`);
  }
}