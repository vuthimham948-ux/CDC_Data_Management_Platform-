import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { CreateComplianceDto, UpdateComplianceDto, ComplianceQueryDto } from './dto/create-compliance.dto';

@Injectable()
export class ComplianceService {
  private readonly logger = new Logger(ComplianceService.name);

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateComplianceDto, userId: string) {
    return this.prisma.complianceRecord.create({
      data: {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        status: dto.status || 'PENDING_REVIEW',
        projectId: dto.projectId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        createdById: userId,
      },
    });
  }

  async findAll(query: ComplianceQueryDto) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.complianceRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.complianceRecord.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const record = await this.prisma.complianceRecord.findUnique({ where: { id } });
    if (!record) throw new Error('Compliance record not found');
    return record;
  }

  async update(id: string, dto: UpdateComplianceDto) {
    await this.findById(id);
    return this.prisma.complianceRecord.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
  }
}
