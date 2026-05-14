import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { CreateCalendarEventDto, UpdateCalendarEventDto, CalendarQueryDto } from './dto/create-calendar-event.dto';

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCalendarEventDto, userId: string) {
    return this.prisma.calendarEvent.create({
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type,
        date: new Date(dto.date),
        location: dto.location,
        createdById: userId,
      },
    });
  }

  async findAll(query: CalendarQueryDto) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '50', 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.month && query.year) {
      const year = parseInt(query.year, 10);
      const month = parseInt(query.month, 10) - 1;
      where.date = {
        gte: new Date(year, month, 1),
        lt: new Date(year, month + 1, 1),
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.calendarEvent.findMany({ where, skip, take: limit, orderBy: { date: 'asc' } }),
      this.prisma.calendarEvent.count({ where }),
    ]);

    return { data, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const event = await this.prisma.calendarEvent.findUnique({ where: { id } });
    if (!event) throw new Error('Event not found');
    return event;
  }

  async update(id: string, dto: UpdateCalendarEventDto) {
    await this.findById(id);
    return this.prisma.calendarEvent.update({
      where: { id },
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : undefined,
      },
    });
  }
}
