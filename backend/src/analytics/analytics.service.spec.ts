import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { PrismaService } from '../config/prisma.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let prisma: any;

  const mockPrisma = {
    investmentProject: {
      count: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
    },
    oDAProject: {
      count: jest.fn(),
      groupBy: jest.fn(),
      aggregate: jest.fn(),
      findMany: jest.fn(),
    },
    approval: {
      count: jest.fn(),
      groupBy: jest.fn(),
    },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AnalyticsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    prisma = module.get(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getDashboardSummary', () => {
    it('should return dashboard summary', async () => {
      mockPrisma.investmentProject.count.mockResolvedValue(10);
      mockPrisma.oDAProject.count.mockResolvedValue(5);
      mockPrisma.investmentProject.groupBy
        .mockResolvedValueOnce([
          { status: 'APPROVED', _count: 5 },
          { status: 'DRAFT', _count: 3 },
        ])
        .mockResolvedValueOnce([{ sector: 'AGRICULTURE', _count: 4, _sum: { totalInvestment: 500000 } }])
        .mockResolvedValueOnce([{ province: 'PHNOM_PENH', _count: 6 }]);
      mockPrisma.oDAProject.groupBy.mockResolvedValueOnce([{ status: 'ACTIVE', _count: 3 }]);
      mockPrisma.investmentProject.aggregate.mockResolvedValue({ _sum: { totalInvestment: 1000000 } });
      mockPrisma.oDAProject.aggregate.mockResolvedValue({ _sum: { fundingAmount: 2000000 } });

      const result = await service.getDashboardSummary();

      expect(result).toHaveProperty('totalInvestmentProjects', 10);
      expect(result).toHaveProperty('totalOdaProjects', 5);
      expect(result).toHaveProperty('totalFdi', 1000000);
      expect(result).toHaveProperty('totalOdaFunding', 2000000);
    });
  });

  describe('getInvestmentTrends', () => {
    it('should return monthly trends', async () => {
      const now = new Date();
      const mockProjects = Array.from({ length: 12 }, (_, i) => ({
        createdAt: new Date(now.getFullYear(), now.getMonth() - 11 + i, 1),
        totalInvestment: 100000,
        investmentType: i % 2 === 0 ? 'FOREIGN_DIRECT' : 'LOCAL_INVESTMENT',
        status: 'APPROVED',
      }));

      mockPrisma.investmentProject.findMany.mockResolvedValue(mockProjects);

      const result = await service.getInvestmentTrends(12);
      expect(result.length).toBe(12);
    });
  });

  describe('getProvinceAnalytics', () => {
    it('should return province analytics', async () => {
      mockPrisma.investmentProject.groupBy.mockResolvedValue([
        { province: 'PHNOM_PENH', _count: 5, _sum: { totalInvestment: 1000000 } },
      ]);
      mockPrisma.oDAProject.groupBy.mockResolvedValue([
        { province: 'PHNOM_PENH', _count: 2, _sum: { fundingAmount: 500000 } },
      ]);

      const result = await service.getProvinceAnalytics();
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('province', 'PHNOM_PENH');
      expect(result[0]).toHaveProperty('investmentCount', 5);
    });
  });

  describe('getSectorAnalytics', () => {
    it('should return sector analytics', async () => {
      mockPrisma.investmentProject.groupBy.mockResolvedValue([
        { sector: 'AGRICULTURE', _count: 5, _sum: { totalInvestment: 500000 } },
      ]);
      mockPrisma.oDAProject.groupBy.mockResolvedValue([
        { sector: 'AGRICULTURE', _count: 2, _sum: { fundingAmount: 300000 } },
      ]);

      const result = await service.getSectorAnalytics();
      expect(result).toHaveProperty('investmentBySector');
      expect(result).toHaveProperty('odaBySector');
    });
  });

  describe('getWorkflowAnalytics', () => {
    it('should return workflow analytics', async () => {
      mockPrisma.approval.count.mockResolvedValueOnce(50).mockResolvedValueOnce(10);
      mockPrisma.approval.groupBy.mockResolvedValue([
        { action: 'APPROVE', _count: 30 },
        { action: 'REJECT', _count: 5 },
      ]);
      mockPrisma.investmentProject.count.mockResolvedValue(8);

      const result = await service.getWorkflowAnalytics();
      expect(result).toHaveProperty('totalApprovals', 50);
      expect(result).toHaveProperty('pendingItems', 8);
    });
  });
});
