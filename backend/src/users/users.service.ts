import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { UpdateUserDto, QueryUserDto } from './dto/update-user.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async findAll(query: QueryUserDto) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.role) {
      where.role = query.role;
    }
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { organization: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          organization: true,
          position: true,
          phone: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          _count: {
            select: {
              investmentProjects: true,
              odaProjects: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        organization: true,
        position: true,
        phone: true,
        isActive: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(id: string, dto: UpdateUserDto, adminId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        organization: true,
        isActive: true,
        updatedAt: true,
      },
    });

    await this.auditService.log({
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: id,
      userId: adminId,
      previousValues: {
        role: user.role,
        isActive: user.isActive,
      },
      newValues: dto,
    });

    this.logger.log(`User ${id} updated by admin ${adminId}`);
    return updated;
  }

  async getDashboardStats(userId: string) {
    const [totalProjects, approvedProjects, pendingProjects, totalOda] = await Promise.all([
      this.prisma.investmentProject.count({
        where: { investorId: userId },
      }),
      this.prisma.investmentProject.count({
        where: { investorId: userId, status: 'APPROVED' },
      }),
      this.prisma.investmentProject.count({
        where: {
          investorId: userId,
          status: {
            in: ['PENDING_VALIDATION', 'PENDING_MINISTRY_REVIEW', 'PENDING_CDC_REVIEW', 'PENDING_COUNCIL_APPROVAL'],
          },
        },
      }),
      this.prisma.oDAProject.aggregate({
        where: { donorId: userId },
        _sum: { fundingAmount: true },
      }),
    ]);

    return {
      totalProjects,
      approvedProjects,
      pendingProjects,
      totalOdaFunding: totalOda._sum.fundingAmount || 0,
    };
  }
}
