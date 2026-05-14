import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { InvestmentService } from './investment.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../config/prisma.service';

describe('InvestmentService', () => {
  let service: InvestmentService;
  let prisma: any;
  let auditService: any;
  let notificationsService: any;

  const mockProject = {
    id: 'proj-1',
    projectId: 'INV-TEST123',
    titleEn: 'Test Project',
    titleKh: null,
    sector: 'AGRICULTURE',
    investmentType: 'FOREIGN_DIRECT',
    totalInvestment: 1000000,
    province: 'PHNOM_PENH',
    status: 'DRAFT',
    investorId: 'user-1',
    investor: { id: 'user-1', firstName: 'Test', lastName: 'User', email: 'test@test.com', organization: 'Test Corp' },
    createdAt: new Date(),
    updatedAt: new Date(),
    submittedAt: null,
    decisionAt: null,
    description: 'Test description',
  };

  const mockPrisma = {
    investmentProject: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
    },
    user: {
      findMany: jest.fn(),
    },
    approval: {
      create: jest.fn(),
    },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InvestmentService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuditService, useValue: { log: jest.fn() } },
        { provide: NotificationsService, useValue: { create: jest.fn() } },
      ],
    }).compile();

    service = module.get<InvestmentService>(InvestmentService);
    prisma = module.get(PrismaService);
    auditService = module.get<AuditService>(AuditService);
    notificationsService = module.get<NotificationsService>(NotificationsService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a project successfully', async () => {
      mockPrisma.investmentProject.create.mockResolvedValue(mockProject);
      mockPrisma.user.findMany.mockResolvedValue([{ id: 'admin-1' }]);

      const result = await service.create(
        {
          titleEn: 'Test Project',
          sector: 'AGRICULTURE',
          investmentType: 'FOREIGN_DIRECT',
          totalInvestment: 1000000,
          province: 'PHNOM_PENH',
        },
        'user-1',
      );

      expect(result).toHaveProperty('projectId');
      expect(result).toHaveProperty('titleEn', 'Test Project');
      expect(mockPrisma.investmentProject.create).toHaveBeenCalled();
      expect(notificationsService.create).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return paginated projects', async () => {
      mockPrisma.investmentProject.findMany.mockResolvedValue([mockProject]);
      mockPrisma.investmentProject.count.mockResolvedValue(1);

      const result = await service.findAll({ page: '1', limit: '20' }, 'user-1', 'ADMIN');

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter by investor role', async () => {
      mockPrisma.investmentProject.findMany.mockResolvedValue([mockProject]);
      mockPrisma.investmentProject.count.mockResolvedValue(1);

      const result = await service.findAll({}, 'user-1', 'INVESTOR');

      expect(mockPrisma.investmentProject.findMany).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should return project by id', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(mockProject);

      const result = await service.findById('proj-1', 'user-1', 'ADMIN');

      expect(result).toHaveProperty('projectId', 'INV-TEST123');
    });

    it('should throw NotFoundException for unknown id', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(null);

      await expect(service.findById('unknown', 'user-1', 'ADMIN')).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException for investor accessing other project', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue({ ...mockProject, investorId: 'other-user' });

      await expect(service.findById('proj-1', 'user-1', 'INVESTOR')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('update', () => {
    it('should update a draft project', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(mockProject);
      mockPrisma.investmentProject.update.mockResolvedValue({
        ...mockProject,
        titleEn: 'Updated Project',
      });

      const result = await service.update('proj-1', { titleEn: 'Updated Project' }, 'user-1', 'INVESTOR');

      expect(result).toHaveProperty('titleEn', 'Updated Project');
      expect(auditService.log).toHaveBeenCalled();
    });

    it('should throw ForbiddenException for non-draft project', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue({
        ...mockProject,
        status: 'APPROVED',
      });

      await expect(service.update('proj-1', { titleEn: 'Hacked' }, 'user-1', 'INVESTOR')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('submit', () => {
    it('should submit a draft project', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(mockProject);
      mockPrisma.investmentProject.update.mockResolvedValue({
        ...mockProject,
        status: 'PENDING_VALIDATION',
      });
      mockPrisma.user.findMany.mockResolvedValue([{ id: 'admin-1' }]);

      const result = await service.submit('proj-1', 'user-1');

      expect(result).toHaveProperty('status', 'PENDING_VALIDATION');
      expect(notificationsService.create).toHaveBeenCalled();
    });

    it('should throw ForbiddenException for non-draft', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue({
        ...mockProject,
        status: 'APPROVED',
      });

      await expect(service.submit('proj-1', 'user-1')).rejects.toThrow(ForbiddenException);
    });
  });
});
