import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  ChemicalPropertiesDto,
  LandIdentityDto,
  LandManagementDto,
  PhysicalEnvironmentDto,
} from './create-consultation.dto';

export class UpdateLandIdentityDto extends PartialType(LandIdentityDto) {}

export class UpdatePhysicalEnvironmentDto extends PartialType(
  PhysicalEnvironmentDto,
) {}

export class UpdateLandManagementDto extends PartialType(LandManagementDto) {}

export class UpdateChemicalPropertiesDto extends PartialType(
  ChemicalPropertiesDto,
) {}

export class UpdateConsultationDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateLandIdentityDto)
  land_identity?: UpdateLandIdentityDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdatePhysicalEnvironmentDto)
  physical_environment?: UpdatePhysicalEnvironmentDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateLandManagementDto)
  land_management?: UpdateLandManagementDto;

  @IsOptional()
  @IsBoolean()
  has_lab_data?: boolean;

  @ValidateIf((o) => o.has_lab_data !== false)
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateChemicalPropertiesDto)
  chemical_properties?: UpdateChemicalPropertiesDto | null;
}