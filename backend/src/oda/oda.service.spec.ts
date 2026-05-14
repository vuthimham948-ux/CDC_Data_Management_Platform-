import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { OdaService } from './oda.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../config/prisma.service';

describe('OdaService', () => {
  let service: OdaService;
  let prisma: any;

  const mockProject = {
    id: 'oda-1',
    projectId: 'ODA-TEST',
    titleEn: 'Test ODA Project',
    donorName: 'World Bank',
    fundingAmount: 5000000,
    disbursedAmount: 1000000,
    sector: 'INFRASTRUCTURE',
    province: 'PHNOM_PENH',
    status: 'ACTIVE',
    startDate: new Date(),
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    implementingAgency: 'MPWT',
    donorId: 'user-1',
    donor: { id: 'user-1', firstName: 'Test', lastName: 'User', email: 'test@test.com' },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPrisma = {
    oDAProject: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OdaService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuditService, useValue: { log: jest.fn() } },
        { provide: NotificationsService, useValue: { create: jest.fn() } },
      ],
    }).compile();

    service = module.get<OdaService>(OdaService);
    prisma = module.get(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create ODA project', async () => {
      mockPrisma.oDAProject.create.mockResolvedValue(mockProject);

      const result = await service.create(
        {
          titleEn: 'Test ODA Project',
          donorName: 'World Bank',
          fundingAmount: 5000000,
          sector: 'INFRASTRUCTURE',
          province: 'PHNOM_PENH',
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          implementingAgency: 'MPWT',
        },
        'user-1',
      );

      expect(result).toHaveProperty('projectId');
      expect(result).toHaveProperty('titleEn', 'Test ODA Project');
    });
  });

  describe('findAll', () => {
    it('should return paginated ODA projects', async () => {
      mockPrisma.oDAProject.findMany.mockResolvedValue([mockProject]);
      mockPrisma.oDAProject.count.mockResolvedValue(1);

      const result = await service.findAll({}, 'user-1', 'ADMIN');
      expect(result.data).toHaveLength(1);
    });
  });

  describe('findById', () => {
    it('should return project by id', async () => {
      mockPrisma.oDAProject.findUnique.mockResolvedValue(mockProject);

      const result = await service.findById('oda-1', 'user-1', 'ADMIN');
      expect(result).toHaveProperty('titleEn', 'Test ODA Project');
    });

    it('should throw NotFoundException', async () => {
      mockPrisma.oDAProject.findUnique.mockResolvedValue(null);

      await expect(service.findById('unknown', 'user-1', 'ADMIN')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update ODA project', async () => {
      mockPrisma.oDAProject.findUnique.mockResolvedValue(mockProject);
      mockPrisma.oDAProject.update.mockResolvedValue({ ...mockProject, titleEn: 'Updated ODA' });

      const result = await service.update('oda-1', { titleEn: 'Updated ODA' }, 'user-1', 'DONOR');
      expect(result).toHaveProperty('titleEn', 'Updated ODA');
    });
  });
});
