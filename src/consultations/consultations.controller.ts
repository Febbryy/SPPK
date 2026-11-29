import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { Authguard } from '../auth/guards/auth.guard';
import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { UpdateConsultationDto } from './dto/update-consultation.dto';

@UseGuards(Authguard)
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultationsService: ConsultationsService) {}

  @Post('diagnose')
  async diagnose(@Body() dto: CreateConsultationDto, @Request() req: any) {
    return this.consultationsService.diagnose(dto, req.user.id);
  }

  @Get('history')
  async getHistory(@Request() req: any) {
    return this.consultationsService.findAllByUser(req.user.id);
  }

  @Get(':id')
  async getDetail(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Request() req: any,
  ) {
    return this.consultationsService.findOneByUser(id, req.user.id);
  }

  @Patch(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateConsultationDto,
    @Request() req: any,
  ) {
    return this.consultationsService.updateAndRediagnose(id, dto, req.user.id);
  }

  @Delete(':id')
  async remove(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Request() req: any,
  ) {
    return this.consultationsService.removeByUser(id, req.user.id);
  }
}