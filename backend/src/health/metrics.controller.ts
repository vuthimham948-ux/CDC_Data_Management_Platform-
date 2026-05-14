import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Response } from 'express';
import { PrometheusService } from './prometheus.service';
@ApiTags('Metrics')
@Controller()
export class MetricsController {
  constructor(private prometheusService: PrometheusService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Prometheus metrics endpoint' })
  getMetrics(@Res() res: Response) {
    const metrics = this.prometheusService.getMetrics();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(metrics);
  }
}
