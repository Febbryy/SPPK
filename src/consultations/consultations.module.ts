import { Module } from '@nestjs/common';
import { ConsultationsService } from './consultations.service';
import { ConsultationsController } from './consultations.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SoilConsultation } from './entities/soil-consultation.entity';
import { Crop } from './entities/crop.entity';
import { ExpertRule } from './entities/expert-rule.entity';
import { ExpertRuleSeeder } from '../seeds/expert-rule.seeder';
import { InferenceEngineService } from './engine/inference-engine.service';
import { CropSeeder } from '../seeds/crop.seeder';
import { user } from '../auth/entities/user.entity';
@Module({
  imports: [TypeOrmModule.forFeature([SoilConsultation,Crop,ExpertRule,user])],
  controllers: [ConsultationsController],
  providers: [ConsultationsService,ExpertRuleSeeder,InferenceEngineService,CropSeeder],
})
export class ConsultationsModule {}
