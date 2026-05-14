import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';

@Injectable()
export class PrometheusService {
  private readonly logger = new Logger(PrometheusService.name);
  private metrics: Map<string, number> = new Map();
  private counters: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  constructor(private prisma: PrismaService) {
    this.startMetricsCollection();
  }

  private startMetricsCollection() {
    setInterval(async () => {
      try {
        await this.collectDbMetrics();
      } catch {
        this.logger.warn('Failed to collect DB metrics');
      }
    }, 30000);
  }

  private async collectDbMetrics() {
    const [projectCount, userCount, odaCount, pendingCount] = await Promise.all([
      this.prisma.investmentProject.count(),
      this.prisma.user.count(),
      this.prisma.oDAProject.count(),
      this.prisma.investmentProject.count({
        where: {
          status: {
            in: ['PENDING_VALIDATION', 'PENDING_MINISTRY_REVIEW', 'PENDING_CDC_REVIEW', 'PENDING_COUNCIL_APPROVAL'],
          },
        },
      }),
    ]);

    this.metrics.set('cdc_projects_total', projectCount);
    this.metrics.set('cdc_users_total', userCount);
    this.metrics.set('cdc_oda_projects_total', odaCount);
    this.metrics.set('cdc_pending_approvals', pendingCount);
  }

  incrementCounter(name: string) {
    this.counters.set(name, (this.counters.get(name) || 0) + 1);
  }

  recordHistogram(name: string, value: number) {
    if (!this.histograms.has(name)) {
      this.histograms.set(name, []);
    }
    this.histograms.get(name)!.push(value);
    if (this.histograms.get(name)!.length > 1000) {
      this.histograms.get(name)!.shift();
    }
  }

  getMetrics(): string {
    const lines: string[] = [];

    for (const [name, value] of this.metrics) {
      lines.push(`# HELP ${name} ${name.replace(/_/g, ' ')}`);
      lines.push(`# TYPE ${name} gauge`);
      lines.push(`${name} ${value}`);
    }

    for (const [name, value] of this.counters) {
      lines.push(`# HELP ${name}_total ${name.replace(/_/g, ' ')} total`);
      lines.push(`# TYPE ${name}_total counter`);
      lines.push(`${name}_total ${value}`);
    }

    for (const [name, values] of this.histograms) {
      if (values.length > 0) {
        const sum = values.reduce((a, b) => a + b, 0);
        lines.push(`# HELP ${name}_duration_seconds ${name.replace(/_/g, ' ')} duration`);
        lines.push(`# TYPE ${name}_duration_seconds histogram`);
        lines.push(`${name}_duration_seconds_count ${values.length}`);
        lines.push(`${name}_duration_seconds_sum ${sum}`);
      }
    }

    lines.push('# HELP cdc_uptime_seconds Platform uptime');
    lines.push('# TYPE cdc_uptime_seconds gauge');
    lines.push(`cdc_uptime_seconds ${process.uptime()}`);

    return lines.join('\n');
  }
}
