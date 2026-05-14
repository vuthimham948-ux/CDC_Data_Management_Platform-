import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { CreateInvestmentDto, UpdateInvestmentDto, InvestmentQueryDto } from './dto/create-investment.dto';
import { AuditService } from '../audit/audit.service';
import { NotificationsService } from '../notifications/notifications.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class InvestmentService {
  private readonly logger = new Logger(InvestmentService.name);

  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateInvestmentDto, userId: string) {
    const projectId = `INV-${Date.now().toString(36).toUpperCase()}-${uuidv4().slice(0, 4).toUpperCase()}`;

    const project = await this.prisma.investmentProject.create({
      data: {
        projectId,
        ...dto,
        totalInvestment: dto.totalInvestment,
        investorId: userId,
        status: 'DRAFT',
      },
      include: {
        investor: {
          select: { id: true, firstName: true, lastName: true, email: true, organization: true },
        },
      },
    });

    const admins = await this.prisma.user.findMany({
      where: { role: { in: ['SUPER_ADMIN', 'ADMIN'] } },
      select: { id: true },
    });

    for (const admin of admins) {
      await this.notificationsService.create({
        type: 'SUBMISSION',
        title: 'New Investment Project Created',
        message: `A new project "${project.titleEn}" has been created by ${project.investor.firstName} ${project.investor.lastName}`,
        recipientId: admin.id,
        senderId: userId,
        entityType: 'InvestmentProject',
        entityId: project.id,
      });
    }

    await this.auditService.log({
      action: 'PROJECT_CREATED',
      entity: 'InvestmentProject',
      entityId: project.id,
      userId,
      newValues: {
        projectId: project.projectId,
        titleEn: project.titleEn,
        sector: project.sector,
        totalInvestment: project.totalInvestment,
      },
    });

    this.logger.log(`Investment project created: ${project.projectId} by user ${userId}`);
    return project;
  }

  async findAll(query: InvestmentQueryDto, userId: string, userRole: string) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};

    if (userRole === 'INVESTOR') {
      where.investorId = userId;
    }

    if (query.status) where.status = query.status;
    if (query.sector) where.sector = query.sector;
    if (query.province) where.province = query.province;

    if (query.search) {
      where.OR = [
        { titleEn: { contains: query.search, mode: 'insensitive' } },
        { titleKh: { contains: query.search, mode: 'insensitive' } },
        { projectId: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    if (query.sortBy) {
      orderBy[query.sortBy] = query.sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [projects, total] = await Promise.all([
      this.prisma.investmentProject.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          investor: {
            select: { id: true, firstName: true, lastName: true, email: true, organization: true },
          },
          _count: {
            select: { approvals: true, documents: true },
          },
        },
      }),
      this.prisma.investmentProject.count({ where }),
    ]);

    return {
      data: projects,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string, userId: string, userRole: string) {
    const project = await this.prisma.investmentProject.findUnique({
      where: { id },
      include: {
        investor: {
          select: { id: true, firstName: true, lastName: true, email: true, organization: true, phone: true },
        },
        approvals: {
          include: {
            approver: {
              select: { id: true, firstName: true, lastName: true, role: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        documents: {
          select: { id: true, originalName: true, category: true, size: true, version: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Investment project not found');
    }

    if (userRole === 'INVESTOR' && project.investorId !== userId) {
      throw new ForbiddenException('Access denied to this project');
    }

    return project;
  }

  async update(id: string, dto: UpdateInvestmentDto, userId: string, userRole: string) {
    const project = await this.prisma.investmentProject.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');

    if (userRole === 'INVESTOR' && project.investorId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    if (project.status !== 'DRAFT' && userRole === 'INVESTOR') {
      throw new ForbiddenException('Cannot edit project after submission');
    }

    const previousValues = {
      titleEn: project.titleEn,
      sector: project.sector,
      totalInvestment: project.totalInvestment,
      status: project.status,
    };

    const updated = await this.prisma.investmentProject.update({
      where: { id },
      data: dto,
      include: {
        investor: {
          select: { id: true, firstName: true, lastName: true, organization: true },
        },
      },
    });

    await this.auditService.log({
      action: 'PROJECT_UPDATED',
      entity: 'InvestmentProject',
      entityId: id,
      userId,
      previousValues,
      newValues: dto,
    });

    return updated;
  }

  async submit(id: string, userId: string) {
    const project = await this.prisma.investmentProject.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('Project not found');
    if (project.investorId !== userId) throw new ForbiddenException('Access denied');
    if (project.status !== 'DRAFT') throw new ForbiddenException('Only draft projects can be submitted');

    const updated = await this.prisma.investmentProject.update({
      where: { id },
      data: {
        status: 'PENDING_VALIDATION',
        submittedAt: new Date(),
      },
    });

    await this.prisma.approval.create({
      data: {
        stage: 1,
        totalStages: 4,
        action: 'SUBMIT',
        comments: 'Project submitted for validation',
        approverId: userId,
        investmentProjectId: id,
      },
    });

    const admins = await this.prisma.user.findMany({
      where: { role: { in: ['SUPER_ADMIN', 'ADMIN'] } },
      select: { id: true },
    });

    for (const admin of admins) {
      await this.notificationsService.create({
        type: 'SUBMISSION',
        title: 'Project Submitted for Approval',
        message: `Project ${project.projectId} - "${project.titleEn}" has been submitted for validation`,
        recipientId: admin.id,
        senderId: userId,
        entityType: 'InvestmentProject',
        entityId: project.id,
      });
    }

    await this.auditService.log({
      action: 'PROJECT_SUBMITTED',
      entity: 'InvestmentProject',
      entityId: id,
      userId,
      previousValues: { status: 'DRAFT' },
      newValues: { status: 'PENDING_VALIDATION' },
    });

    return updated;
  }
}
