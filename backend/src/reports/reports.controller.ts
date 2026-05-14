import { Controller, Get, Post, Param, Query, Body, UseGuards, Res } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get()
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'List all reports' })
  async list(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.reportsService.list(parseInt(page || '1'), parseInt(limit || '20'));
  }

  @Get('weekly')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Download weekly CSV report' })
  async downloadWeekly(@Res() res: Response) {
    const { csv, filename } = await this.reportsService.generateCsvReport('weekly');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  }

  @Get('monthly')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Download monthly CSV report' })
  async downloadMonthly(@Res() res: Response) {
    const { csv, filename } = await this.reportsService.generateCsvReport('monthly');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  }

  @Get('data')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Get raw report data' })
  async getReportData() {
    return this.reportsService.getReportData();
  }

  @Post('generate')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Generate a report' })
  async generate(
    @Body() dto: { type: string; format: string; dateFrom?: string; dateTo?: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.reportsService.generate(dto, userId);
  }

  @Get(':id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Get report by ID' })
  async findById(@Param('id') id: string) {
    return this.reportsService.findById(id);
  }

  @Get(':id/download')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @ApiOperation({ summary: 'Download report file' })
  async download(@Param('id') id: string, @Res() res: Response) {
    const { csv, filename } = await this.reportsService.download(id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  }
}
