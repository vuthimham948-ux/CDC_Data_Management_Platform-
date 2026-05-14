import { Test, TestingModule } from '@nestjs/testing';
import { CalendarService } from './calendar.service';
import { PrismaService } from '../config/prisma.service';

describe('CalendarService', () => {
  let service: CalendarService;
  let prisma: PrismaService;

  const mockPrisma = {
    calendarEvent: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CalendarService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<CalendarService>(CalendarService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a calendar event', async () => {
      const dto = {
        title: 'Meeting',
        description: 'Project review',
        type: 'MEETING' as const,
        date: '2025-01-15',
        location: 'CDC Office',
      };
      const userId = 'user-1';
      mockPrisma.calendarEvent.create.mockResolvedValue({ id: 'event-1', ...dto, createdById: userId });

      const result = await service.create(dto, userId);

      expect(mockPrisma.calendarEvent.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: 'Meeting',
          createdById: 'user-1',
        }),
      });
      expect(result.id).toBe('event-1');
    });
  });

  describe('findAll', () => {
    it('should return paginated events', async () => {
      const events = [{ id: '1', title: 'Meeting' }];
      mockPrisma.calendarEvent.findMany.mockResolvedValue(events);
      mockPrisma.calendarEvent.count.mockResolvedValue(1);

      const result = await service.findAll({ page: '1', limit: '10' });

      expect(result.data).toEqual(events);
      expect(result.meta.total).toBe(1);
    });
  });

  describe('findById', () => {
    it('should return a single event', async () => {
      const event = { id: '1', title: 'Meeting' };
      mockPrisma.calendarEvent.findUnique.mockResolvedValue(event);

      const result = await service.findById('1');

      expect(result).toEqual(event);
    });

    it('should throw when event not found', async () => {
      mockPrisma.calendarEvent.findUnique.mockResolvedValue(null);

      await expect(service.findById('nonexistent')).rejects.toThrow('Event not found');
    });
  });

  describe('update', () => {
    it('should update an existing event', async () => {
      const existing = { id: '1', title: 'Old' };
      const dto = { title: 'Updated' };
      mockPrisma.calendarEvent.findUnique.mockResolvedValue(existing);
      mockPrisma.calendarEvent.update.mockResolvedValue({ ...existing, ...dto });

      const result = await service.update('1', dto as any);

      expect(result.title).toBe('Updated');
    });
  });
});
