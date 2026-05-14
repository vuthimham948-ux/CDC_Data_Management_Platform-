import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../config/prisma.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async generateCsvReport(type: 'weekly' | 'monthly'): Promise<{ csv: string; filename: string }> {
    const projects = await this.prisma.investmentProject.findMany({
      include: { investor: { select: { firstName: true, lastName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const headers = 'Project ID,Title,Sector,Investment Type,Investment Amount,Province,Status,Created At\n';
    const rows = projects
      .map(
        (p) =>
          `${p.projectId},"${p.titleEn}",${p.sector},${p.investmentType},${p.totalInvestment},${p.province},${p.status},${p.createdAt.toISOString()}`,
      )
      .join('\n');

    const date = new Date().toISOString().split('T')[0];
    return { csv: headers + rows, filename: `cdc-${type}-report-${date}.csv` };
  }

  async list(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.report.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          generatedBy: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      this.prisma.report.count(),
    ]);
    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const report = await this.prisma.report.findUnique({
      where: { id },
      include: {
        generatedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!report) throw new NotFoundException('Report not found');
    return report;
  }

  async generate(dto: { type: string; format: string; dateFrom?: string; dateTo?: string }, userId: string) {
    const { csv, filename } = await this.generateCsvReport('weekly');
    const report = await this.prisma.report.create({
      data: {
        name: filename.replace('.csv', ''),
        type: dto.type,
        format: dto.format,
        fileSize: Buffer.byteLength(csv, 'utf-8'),
        dateFrom: dto.dateFrom ? new Date(dto.dateFrom) : null,
        dateTo: dto.dateTo ? new Date(dto.dateTo) : null,
        generatedById: userId,
      },
    });
    return report;
  }

  async getDownloadUrl(id: string): Promise<string> {
    await this.findById(id);
    return `/api/v1/reports/${id}/download`;
  }

  async download(id: string) {
    const report = await this.findById(id);
    const { csv, filename } = await this.generateCsvReport('weekly');
    return { csv, filename, report };
  }

  @Cron(CronExpression.EVERY_WEEKDAY)
  async handleWeeklyReport() {
    this.logger.log('Generating weekly report...');
    await this.deliverReport('weekly');
  }

  @Cron('0 0 1 * *')
  async handleMonthlyReport() {
    this.logger.log('Generating monthly report...');
    await this.deliverReport('monthly');
  }

  private async deliverReport(type: 'weekly' | 'monthly') {
    try {
      const admins = await this.prisma.user.findMany({
        where: { role: { in: ['SUPER_ADMIN', 'ADMIN'] } },
        select: { email: true },
      });

      const { csv, filename } = await this.generateCsvReport(type);

      for (const admin of admins) {
        await this.emailService.sendReport(
          admin.email,
          `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
          Buffer.from(csv),
          filename,
        );
      }
      this.logger.log(`${type} report delivered to ${admins.length} admins`);
    } catch (err: any) {
      this.logger.error(`Failed to deliver ${type} report: ${err.message}`);
    }
  }

  async getReportData() {
    const [investments, oda, users] = await Promise.all([
      this.prisma.investmentProject.findMany({
        include: { investor: { select: { firstName: true, lastName: true, email: true, organization: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.oDAProject.findMany({
        include: { donor: { select: { firstName: true, lastName: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.findMany({
        select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
      }),
    ]);

    return { investments, oda, users, generatedAt: new Date().toISOString() };
  }
}
