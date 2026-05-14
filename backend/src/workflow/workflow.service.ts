import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { ProjectStatus } from '@prisma/client';
import { CreateApprovalDto, WorkflowQueryDto } from './dto/create-approval.dto';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';

const STAGE_TO_STATUS: Record<number, ProjectStatus> = {
  1: 'PENDING_VALIDATION',
  2: 'PENDING_MINISTRY_REVIEW',
  3: 'PENDING_CDC_REVIEW',
  4: 'PENDING_COUNCIL_APPROVAL',
};

const ODA_STAGE_TO_STATUS: Record<number, string> = {
  1: 'NEGOTIATING',
  2: 'ACTIVE',
  3: 'COMPLETED',
};

@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
    private notificationsService: NotificationsService,
  ) {}

  async processApproval(dto: CreateApprovalDto, userId: string) {
    const { investmentProjectId, odaProjectId, action, comments, stage } = dto;

    if (!investmentProjectId && !odaProjectId) {
      throw new BadRequestException('Either investmentProjectId or odaProjectId is required');
    }

    let project: any;
    let projectType: string;

    if (investmentProjectId) {
      project = await this.prisma.investmentProject.findUnique({
        where: { id: investmentProjectId },
        include: { investor: true },
      });
      projectType = 'InvestmentProject';
    } else {
      project = await this.prisma.oDAProject.findUnique({
        where: { id: odaProjectId },
        include: { donor: true },
      });
      projectType = 'ODAProject';
    }

    if (!project) throw new NotFoundException('Project not found');

    const currentStage = stage || this.getCurrentStage(project.status, projectType);
    const totalStages = projectType === 'InvestmentProject' ? 4 : 3;

    const approval = await this.prisma.approval.create({
      data: {
        stage: currentStage,
        totalStages,
        action,
        comments,
        approverId: userId,
        investmentProjectId: investmentProjectId || null,
        odaProjectId: odaProjectId || null,
        isApproved: action === 'APPROVE' ? true : action === 'REJECT' ? false : null,
      },
      include: {
        approver: {
          select: { id: true, firstName: true, lastName: true, role: true },
        },
      },
    });

    if (action === 'APPROVE') {
      await this.advanceWorkflow(project, currentStage, totalStages, projectType);
      await this.notificationsService.create({
        type: 'APPROVAL',
        title: `Project Approved - Stage ${currentStage}`,
        message: `Your project ${project.projectId} has been approved at stage ${currentStage}`,
        recipientId: project.investorId || project.donorId,
        senderId: userId,
        entityType: projectType,
        entityId: project.id,
      });
    } else if (action === 'REJECT') {
      await this.rejectProject(project, projectType, comments);
      await this.notificationsService.create({
        type: 'REJECTION',
        title: 'Project Rejected',
        message: `Your project ${project.projectId} has been rejected. Reason: ${comments || 'No reason provided'}`,
        recipientId: project.investorId || project.donorId,
        senderId: userId,
        entityType: projectType,
        entityId: project.id,
      });
    } else if (action === 'RETURN_FOR_REVISION') {
      await this.returnForRevision(project, projectType, comments);
      await this.notificationsService.create({
        type: 'RETURN_FOR_REVISION',
        title: 'Project Returned for Revision',
        message: `Your project ${project.projectId} needs revision. Comments: ${comments || 'No comments'}`,
        recipientId: project.investorId || project.donorId,
        senderId: userId,
        entityType: projectType,
        entityId: project.id,
      });
    }

    await this.auditService.log({
      action: `WORKFLOW_${action}`,
      entity: projectType,
      entityId: project.id,
      userId,
      previousValues: { status: project.status, stage: currentStage },
      newValues: { action, comments },
    });

    return approval;
  }

  async getPendingApprovals(userId: string, query: WorkflowQueryDto) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);

    const pendingStatuses: ProjectStatus[] = [
      'PENDING_VALIDATION',
      'PENDING_MINISTRY_REVIEW',
      'PENDING_CDC_REVIEW',
      'PENDING_COUNCIL_APPROVAL',
    ];

    const [investments, oda] = await Promise.all([
      this.prisma.investmentProject.findMany({
        where: { status: { in: pendingStatuses } },
        include: {
          investor: { select: { id: true, firstName: true, lastName: true, organization: true } },
          approvals: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { updatedAt: 'asc' },
      }),
      this.prisma.oDAProject.findMany({
        where: { status: { in: ['PROPOSED', 'NEGOTIATING', 'ACTIVE'] } },
        include: {
          donor: { select: { id: true, firstName: true, lastName: true, organization: true } },
        },
        orderBy: { updatedAt: 'asc' },
      }),
    ]);

    return {
      data: {
        investmentProjects: investments,
        odaProjects: oda,
      },
      meta: { total: investments.length + oda.length, page, limit },
    };
  }

  async getWorkflowHistory(projectId: string, projectType: string) {
    const where = projectType === 'INVESTMENT' ? { investmentProjectId: projectId } : { odaProjectId: projectId };

    return this.prisma.approval.findMany({
      where,
      include: {
        approver: { select: { id: true, firstName: true, lastName: true, role: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  private getCurrentStage(status: string, projectType?: string): number {
    if (projectType === 'ODAProject') {
      const odaStageMap: Record<string, number> = {
        PROPOSED: 0,
        NEGOTIATING: 1,
        ACTIVE: 2,
        COMPLETED: 3,
      };
      return odaStageMap[status] ?? 1;
    }
    const stageMap: Record<string, number> = {
      DRAFT: 0,
      PENDING_VALIDATION: 1,
      PENDING_MINISTRY_REVIEW: 2,
      PENDING_CDC_REVIEW: 3,
      PENDING_COUNCIL_APPROVAL: 4,
    };
    return stageMap[status] || 1;
  }

  private async advanceWorkflow(project: any, currentStage: number, totalStages: number, projectType: string) {
    if (currentStage >= totalStages) {
      if (projectType === 'InvestmentProject') {
        await this.prisma.investmentProject.update({
          where: { id: project.id },
          data: { status: 'APPROVED', decisionAt: new Date() },
        });
      } else {
        await this.prisma.oDAProject.update({
          where: { id: project.id },
          data: { status: 'COMPLETED' },
        });
      }
      this.logger.log(`Project ${project.projectId} fully approved`);
    } else {
      const nextStage = currentStage + 1;

      if (projectType === 'InvestmentProject') {
        const nextStatus = STAGE_TO_STATUS[nextStage] || 'PENDING_MINISTRY_REVIEW';
        await this.prisma.investmentProject.update({
          where: { id: project.id },
          data: { status: nextStatus },
        });
      } else {
        const nextStatus = ODA_STAGE_TO_STATUS[nextStage] || 'ACTIVE';
        await this.prisma.oDAProject.update({
          where: { id: project.id },
          data: { status: nextStatus as any },
        });
      }

      this.logger.log(`Project ${project.projectId} advanced to stage ${nextStage}`);
    }
  }

  private async rejectProject(project: any, projectType: string, comments?: string) {
    if (projectType === 'InvestmentProject') {
      await this.prisma.investmentProject.update({
        where: { id: project.id },
        data: { status: 'REJECTED', decisionAt: new Date() },
      });
    } else {
      await this.prisma.oDAProject.update({
        where: { id: project.id },
        data: { status: 'CANCELLED' },
      });
    }
    this.logger.log(`Project ${project.projectId} rejected: ${comments}`);
  }

  private async returnForRevision(project: any, projectType: string, comments?: string) {
    if (projectType === 'InvestmentProject') {
      await this.prisma.investmentProject.update({
        where: { id: project.id },
        data: { status: 'DRAFT' },
      });
    } else {
      await this.prisma.oDAProject.update({
        where: { id: project.id },
        data: { status: 'PROPOSED' },
      });
    }
    this.logger.log(`Project ${project.projectId} returned for revision: ${comments}`);
  }
}
