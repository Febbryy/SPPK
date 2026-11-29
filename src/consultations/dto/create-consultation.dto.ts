import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  ConservationTech,
  FreshwaterSource,
  SoilAmendment,
  SoilTexture,
  TopographyType,
  WindIntensity,
} from '../enum/soil-consultation.enum';

export class LandIdentityDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama lahan wajib diisi' })
  land_name: string;

  @IsString()
  @IsNotEmpty({ message: 'Lokasi lahan wajib diisi' })
  location: string;

  @IsNumber()
  @Min(0.01)
  area_hectares: number;
}

export class PhysicalEnvironmentDto {
  @IsNumber()
  @Min(0)
  coastline_distance_meters: number;

  @IsEnum(SoilTexture)
  soil_texture: SoilTexture;

  @IsEnum(FreshwaterSource)
  freshwater_source: FreshwaterSource;

  @IsOptional()
  @IsNumber()
  @Min(0)
  well_depth_meters?: number;

  @IsEnum(TopographyType)
  topography: TopographyType;

  @IsEnum(WindIntensity)
  wind_intensity: WindIntensity;
}

export class LandManagementDto {
  @IsArray()
  @IsEnum(SoilAmendment, { each: true })
  soil_amendments: SoilAmendment[];

  @IsArray()
  @IsEnum(ConservationTech, { each: true })
  conservation_technologies: ConservationTech[];
}

export class MeasurementValueDto {
  @IsNumber()
  @Min(0)
  value: number;

  @IsString()
  @IsNotEmpty()
  unit: string;
}

export class MacronutrientsDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => MeasurementValueDto)
  nitrogen_n?: MeasurementValueDto | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => MeasurementValueDto)
  phosphorus_p?: MeasurementValueDto | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => MeasurementValueDto)
  potassium_k?: MeasurementValueDto | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  calcium_ca_percent?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  magnesium_mg_percent?: number | null;
}

export class ChemicalPropertiesDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(14)
  ph_h2o?: number | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => MeasurementValueDto)
  salinity?: MeasurementValueDto | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cation_exchange_capacity_me?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sodium_na_me?: number | null;

  @IsOptional()
  @ValidateNested()
  @Type(() => MacronutrientsDto)
  macronutrients?: MacronutrientsDto | null;
}

export class CreateConsultationDto {
  @ValidateNested()
  @Type(() => LandIdentityDto)
  land_identity: LandIdentityDto;

  @ValidateNested()
  @Type(() => PhysicalEnvironmentDto)
  physical_environment: PhysicalEnvironmentDto;

  @ValidateNested()
  @Type(() => LandManagementDto)
  land_management: LandManagementDto;

  @IsBoolean()
  has_lab_data: boolean;

  @ValidateIf((o) => o.has_lab_data === true)
  @IsOptional()
  @ValidateNested()
  @Type(() => ChemicalPropertiesDto)
  chemical_properties?: ChemicalPropertiesDto | null;
}