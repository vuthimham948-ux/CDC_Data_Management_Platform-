import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';
import { PrismaService } from '../config/prisma.service';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let prisma: any;

  const mockNotification = {
    id: 'notif-1',
    type: 'SUBMISSION',
    title: 'Test Notification',
    message: 'Test message',
    recipientId: 'user-1',
    senderId: 'admin-1',
    entityType: 'InvestmentProject',
    entityId: 'proj-1',
    isRead: false,
    createdAt: new Date(),
    sender: { id: 'admin-1', firstName: 'Admin', lastName: 'User' },
  };

  const mockPrisma = {
    notification: {
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
    prisma = module.get(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create notification', async () => {
      mockPrisma.notification.create.mockResolvedValue(mockNotification);

      const result = await service.create({
        type: 'SUBMISSION',
        title: 'Test Notification',
        message: 'Test message',
        recipientId: 'user-1',
        senderId: 'admin-1',
      });

      expect(result).toHaveProperty('title', 'Test Notification');
      expect(mockPrisma.notification.create).toHaveBeenCalled();
    });
  });

  describe('findByUser', () => {
    it('should return paginated notifications', async () => {
      mockPrisma.notification.findMany.mockResolvedValue([mockNotification]);
      mockPrisma.notification.count.mockResolvedValueOnce(1).mockResolvedValueOnce(0);

      const result = await service.findByUser('user-1');
      expect(result.data).toHaveLength(1);
      expect(result.meta.unreadCount).toBe(0);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      mockPrisma.notification.findFirst.mockResolvedValue(mockNotification);
      mockPrisma.notification.update.mockResolvedValue({ ...mockNotification, isRead: true });

      const result = await service.markAsRead('notif-1', 'user-1');
      expect(result).toHaveProperty('isRead', true);
    });

    it('should throw error for invalid notification', async () => {
      mockPrisma.notification.findFirst.mockResolvedValue(null);

      await expect(service.markAsRead('unknown', 'user-1')).rejects.toThrow('Notification not found');
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all as read', async () => {
      mockPrisma.notification.updateMany.mockResolvedValue({ count: 5 });

      const result = await service.markAllAsRead('user-1');
      expect(result).toEqual({ success: true });
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count', async () => {
      mockPrisma.notification.count.mockResolvedValue(3);

      const result = await service.getUnreadCount('user-1');
      expect(result).toEqual({ count: 3 });
    });
  });
});
