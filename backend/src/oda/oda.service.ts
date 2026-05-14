import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { CreateOdaDto, UpdateOdaDto, OdaQueryDto } from './dto/create-oda.dto';
import { AuditService } from '../audit/audit.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OdaService {
  private readonly logger = new Logger(OdaService.name);

  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async create(dto: CreateOdaDto, userId: string) {
    const projectId = `ODA-${Date.now().toString(36).toUpperCase()}-${uuidv4().slice(0, 4).toUpperCase()}`;

    const project = await this.prisma.oDAProject.create({
      data: {
        projectId,
        ...dto,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        donorId: userId,
      },
      include: {
        donor: {
          select: { id: true, firstName: true, lastName: true, email: true, organization: true },
        },
      },
    });

    await this.auditService.log({
      action: 'ODA_PROJECT_CREATED',
      entity: 'ODAProject',
      entityId: project.id,
      userId,
      newValues: { projectId: project.projectId, titleEn: project.titleEn, fundingAmount: project.fundingAmount },
    });

    this.logger.log(`ODA project created: ${project.projectId}`);
    return project;
  }

  async findAll(query: OdaQueryDto, userId: string, userRole: string) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (userRole === 'DONOR') where.donorId = userId;
    if (query.status) where.status = query.status;
    if (query.sector) where.sector = query.sector;
    if (query.province) where.province = query.province;
    if (query.search) {
      where.OR = [
        { titleEn: { contains: query.search, mode: 'insensitive' } },
        { titleKh: { contains: query.search, mode: 'insensitive' } },
        { projectId: { contains: query.search, mode: 'insensitive' } },
        { donorName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [projects, total] = await Promise.all([
      this.prisma.oDAProject.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          donor: {
            select: { id: true, firstName: true, lastName: true, organization: true },
          },
          _count: { select: { documents: true, approvals: true } },
        },
      }),
      this.prisma.oDAProject.count({ where }),
    ]);

    return { data: projects, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string, userId: string, userRole: string) {
    const project = await this.prisma.oDAProject.findUnique({
      where: { id },
      include: {
        donor: {
          select: { id: true, firstName: true, lastName: true, email: true, organization: true },
        },
        approvals: {
          include: {
            approver: { select: { id: true, firstName: true, lastName: true, role: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        documents: {
          select: { id: true, originalName: true, category: true, size: true, version: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!project) throw new NotFoundException('ODA project not found');
    if (userRole === 'DONOR' && project.donorId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return project;
  }

  async update(id: string, dto: UpdateOdaDto, userId: string, userRole: string) {
    const project = await this.prisma.oDAProject.findUnique({ where: { id } });
    if (!project) throw new NotFoundException('ODA project not found');
    if (userRole === 'DONOR' && project.donorId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const updated = await this.prisma.oDAProject.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.startDate ? { startDate: new Date(dto.startDate) } : {}),
        ...(dto.endDate ? { endDate: new Date(dto.endDate) } : {}),
      },
    });

    await this.auditService.log({
      action: 'ODA_PROJECT_UPDATED',
      entity: 'ODAProject',
      entityId: id,
      userId,
      previousValues: { status: project.status, fundingAmount: project.fundingAmount },
      newValues: dto,
    });

    return updated;
  }
}
