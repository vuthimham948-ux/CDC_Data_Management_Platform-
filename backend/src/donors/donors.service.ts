import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { CreateDonorDto, UpdateDonorDto, DonorQueryDto } from './dto/create-donor.dto';

@Injectable()
export class DonorsService {
  private readonly logger = new Logger(DonorsService.name);

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateDonorDto, userId: string) {
    return this.prisma.donor.create({
      data: {
        name: dto.name,
        country: dto.country,
        contactEmail: dto.contactEmail,
        contactPhone: dto.contactPhone,
        website: dto.website,
        focusSector: dto.focusSector,
        createdById: userId,
      },
    });
  }

  async findAll(query: DonorQueryDto) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { country: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.donor.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.donor.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const donor = await this.prisma.donor.findUnique({ where: { id } });
    if (!donor) throw new Error('Donor not found');
    return donor;
  }

  async update(id: string, dto: UpdateDonorDto) {
    await this.findById(id);
    return this.prisma.donor.update({ where: { id }, data: dto });
  }
}
