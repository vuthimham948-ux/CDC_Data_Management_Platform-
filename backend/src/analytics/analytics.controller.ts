import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get national dashboard summary' })
  async getDashboardSummary() {
    return this.analyticsService.getDashboardSummary();
  }

  @Get('investment-trends')
  @ApiOperation({ summary: 'Get monthly investment trends' })
  async getInvestmentTrends(@Query('months') months?: string) {
    return this.analyticsService.getInvestmentTrends(parseInt(months || '12'));
  }

  @Get('by-province')
  @ApiOperation({ summary: 'Get analytics by province' })
  async getProvinceAnalytics() {
    return this.analyticsService.getProvinceAnalytics();
  }

  @Get('by-sector')
  @ApiOperation({ summary: 'Get analytics by sector' })
  async getSectorAnalytics() {
    return this.analyticsService.getSectorAnalytics();
  }

  @Get('workflow')
  @ApiOperation({ summary: 'Get workflow analytics' })
  async getWorkflowAnalytics() {
    return this.analyticsService.getWorkflowAnalytics();
  }
}
