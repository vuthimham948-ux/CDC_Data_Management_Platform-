import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(private prisma: PrismaService) {}

  async getDashboardSummary() {
    const [
      totalInvestmentProjects,
      totalOdaProjects,
      projectStatusCounts,
      sectorDistribution,
      provinceDistribution,
      odaStatusCounts,
      totalFdi,
      totalOdaFunding,
    ] = await Promise.all([
      this.prisma.investmentProject.count(),
      this.prisma.oDAProject.count(),
      this.prisma.investmentProject.groupBy({
        by: ['status'],
        _count: true,
      }),
      this.prisma.investmentProject.groupBy({
        by: ['sector'],
        _count: true,
        _sum: { totalInvestment: true },
      }),
      this.prisma.investmentProject.groupBy({
        by: ['province'],
        _count: true,
      }),
      this.prisma.oDAProject.groupBy({
        by: ['status'],
        _count: true,
      }),
      this.prisma.investmentProject.aggregate({
        where: { investmentType: 'FOREIGN_DIRECT' },
        _sum: { totalInvestment: true },
      }),
      this.prisma.oDAProject.aggregate({
        _sum: { fundingAmount: true },
      }),
    ]);

    return {
      totalInvestmentProjects,
      totalOdaProjects,
      totalFdi: totalFdi._sum.totalInvestment || 0,
      totalOdaFunding: totalOdaFunding._sum.fundingAmount || 0,
      projectStatusCounts,
      sectorDistribution,
      provinceDistribution,
      odaStatusCounts,
    };
  }

  async getInvestmentTrends(months = 12) {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const projects = await this.prisma.investmentProject.findMany({
      where: { createdAt: { gte: startDate } },
      select: {
        createdAt: true,
        totalInvestment: true,
        investmentType: true,
        status: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const monthlyData: Record<string, { count: number; totalInvestment: number; fdi: number; local: number }> = {};

    for (let i = 0; i < months; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - (months - 1 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyData[key] = { count: 0, totalInvestment: 0, fdi: 0, local: 0 };
    }

    for (const p of projects) {
      const key = `${p.createdAt.getFullYear()}-${String(p.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key]) {
        monthlyData[key].count++;
        monthlyData[key].totalInvestment += Number(p.totalInvestment);
        if (p.investmentType === 'FOREIGN_DIRECT') {
          monthlyData[key].fdi += Number(p.totalInvestment);
        } else {
          monthlyData[key].local += Number(p.totalInvestment);
        }
      }
    }

    return Object.entries(monthlyData).map(([month, data]) => ({
      month,
      ...data,
    }));
  }

  async getProvinceAnalytics() {
    const investmentByProvince = await this.prisma.investmentProject.groupBy({
      by: ['province'],
      _count: true,
      _sum: { totalInvestment: true },
    });

    const odaByProvince = await this.prisma.oDAProject.groupBy({
      by: ['province'],
      _count: true,
      _sum: { fundingAmount: true },
    });

    const provinceMap = new Map<string, any>();

    for (const item of investmentByProvince) {
      provinceMap.set(item.province, {
        province: item.province,
        investmentCount: item._count,
        totalInvestment: item._sum.totalInvestment || 0,
        odaCount: 0,
        totalOda: 0,
      });
    }

    for (const item of odaByProvince) {
      if (provinceMap.has(item.province)) {
        const existing = provinceMap.get(item.province);
        existing.odaCount = item._count;
        existing.totalOda = item._sum.fundingAmount || 0;
      } else {
        provinceMap.set(item.province, {
          province: item.province,
          investmentCount: 0,
          totalInvestment: 0,
          odaCount: item._count,
          totalOda: item._sum.fundingAmount || 0,
        });
      }
    }

    return Array.from(provinceMap.values());
  }

  async getSectorAnalytics() {
    const investmentBySector = await this.prisma.investmentProject.groupBy({
      by: ['sector'],
      _count: true,
      _sum: { totalInvestment: true },
      orderBy: { _sum: { totalInvestment: 'desc' } },
    });

    const odaBySector = await this.prisma.oDAProject.groupBy({
      by: ['sector'],
      _count: true,
      _sum: { fundingAmount: true },
    });

    return {
      investmentBySector,
      odaBySector,
    };
  }

  async getWorkflowAnalytics() {
    const [totalApprovals, approvalsByAction, avgApprovalTime, pendingItems] = await Promise.all([
      this.prisma.approval.count(),
      this.prisma.approval.groupBy({
        by: ['action'],
        _count: true,
      }),
      this.prisma.approval.count({
        where: {
          action: 'APPROVE',
          createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      }),
      this.prisma.investmentProject.count({
        where: {
          status: {
            in: ['PENDING_VALIDATION', 'PENDING_MINISTRY_REVIEW', 'PENDING_CDC_REVIEW', 'PENDING_COUNCIL_APPROVAL'],
          },
        },
      }),
    ]);

    return {
      totalApprovals,
      approvalsByAction,
      avgApprovalTime30d: avgApprovalTime,
      pendingItems,
    };
  }
}
