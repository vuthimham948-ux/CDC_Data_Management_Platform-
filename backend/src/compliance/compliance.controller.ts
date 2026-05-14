import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { CreateComplianceDto, UpdateComplianceDto, ComplianceQueryDto } from './dto/create-compliance.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Compliance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('compliance')
export class ComplianceController {
  constructor(private complianceService: ComplianceService) {}

  @Post()
  @ApiOperation({ summary: 'Create compliance record' })
  async create(@Body() dto: CreateComplianceDto, @CurrentUser('id') userId: string) {
    return this.complianceService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List compliance records' })
  async findAll(@Query() query: ComplianceQueryDto) {
    return this.complianceService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get compliance record by ID' })
  async findById(@Param('id') id: string) {
    return this.complianceService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update compliance record' })
  async update(@Param('id') id: string, @Body() dto: UpdateComplianceDto) {
    return this.complianceService.update(id, dto);
  }
}
