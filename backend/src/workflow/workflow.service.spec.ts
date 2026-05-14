import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../config/prisma.service';

describe('WorkflowService', () => {
  let service: WorkflowService;
  let prisma: any;
  let notificationsService: any;

  const mockProject = {
    id: 'proj-1',
    projectId: 'INV-TEST',
    titleEn: 'Test Project',
    status: 'PENDING_VALIDATION',
    investorId: 'user-1',
    donorId: null,
    investor: { id: 'user-1', firstName: 'Test', lastName: 'User', email: 'test@test.com' },
    approvals: [],
  };

  const mockApproval = {
    id: 'app-1',
    stage: 1,
    totalStages: 4,
    action: 'APPROVE',
    comments: 'Approved',
    approverId: 'admin-1',
    investmentProjectId: 'proj-1',
    isApproved: true,
    createdAt: new Date(),
    approver: { id: 'admin-1', firstName: 'Admin', lastName: 'User', role: 'ADMIN' },
  };

  const mockPrisma = {
    investmentProject: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    oDAProject: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    approval: {
      create: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WorkflowService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuditService, useValue: { log: jest.fn() } },
        { provide: NotificationsService, useValue: { create: jest.fn() } },
      ],
    }).compile();

    service = module.get<WorkflowService>(WorkflowService);
    prisma = module.get(PrismaService);
    notificationsService = module.get<NotificationsService>(NotificationsService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('processApproval', () => {
    it('should approve and advance workflow', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(mockProject);
      mockPrisma.approval.create.mockResolvedValue(mockApproval);
      mockPrisma.investmentProject.update.mockResolvedValue({
        ...mockProject,
        status: 'PENDING_MINISTRY_REVIEW',
      });

      const result = await service.processApproval(
        {
          investmentProjectId: 'proj-1',
          action: 'APPROVE',
          comments: 'Looks good',
          stage: 1,
        },
        'admin-1',
      );

      expect(result).toHaveProperty('action', 'APPROVE');
      expect(notificationsService.create).toHaveBeenCalled();
    });

    it('should reject the project', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(mockProject);
      mockPrisma.approval.create.mockResolvedValue({ ...mockApproval, action: 'REJECT', isApproved: false });
      mockPrisma.investmentProject.update.mockResolvedValue({ ...mockProject, status: 'REJECTED' });

      const result = await service.processApproval(
        { investmentProjectId: 'proj-1', action: 'REJECT', comments: 'Insufficient documentation' },
        'admin-1',
      );

      expect(result).toHaveProperty('action', 'REJECT');
      expect(notificationsService.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException for invalid project', async () => {
      mockPrisma.investmentProject.findUnique.mockResolvedValue(null);

      await expect(
        service.processApproval({ investmentProjectId: 'unknown', action: 'APPROVE' }, 'admin-1'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for missing project ids', async () => {
      await expect(service.processApproval({ action: 'APPROVE' }, 'admin-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('getPendingApprovals', () => {
    it('should return pending approvals', async () => {
      mockPrisma.investmentProject.findMany.mockResolvedValue([mockProject]);
      mockPrisma.oDAProject.findMany.mockResolvedValue([]);

      const result = await service.getPendingApprovals('admin-1', {});

      expect(result.data.investmentProjects).toHaveLength(1);
      expect(result.data.odaProjects).toHaveLength(0);
    });
  });

  describe('getWorkflowHistory', () => {
    it('should return workflow history', async () => {
      mockPrisma.approval.findMany.mockResolvedValue([mockApproval]);

      const result = await service.getWorkflowHistory('proj-1', 'INVESTMENT');

      expect(result).toHaveLength(1);
      expect(mockPrisma.approval.findMany).toHaveBeenCalled();
    });
  });
});
