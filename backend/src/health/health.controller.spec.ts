import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { PrismaService } from '../config/prisma.service';
import * as net from 'net';

jest.mock('net', () => {
  const mockSocket = {
    setTimeout: jest.fn(),
    on: jest.fn(),
    connect: jest.fn(),
    destroy: jest.fn(),
  };
  mockSocket.on.mockImplementation((event, handler) => {
    if (event === 'connect') {
      setTimeout(() => handler(), 0);
    }
    return mockSocket;
  });
  return {
    Socket: jest.fn(() => mockSocket),
  };
});

describe('HealthController', () => {
  let controller: HealthController;
  let prisma: any;

  const mockPrisma = {
    $queryRaw: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    prisma = module.get(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('check', () => {
    it('should return ok status when all services are healthy', async () => {
      mockPrisma.$queryRaw.mockResolvedValue([{ '1': 1 }]);

      const result = await controller.check();
      expect(result).toHaveProperty('status', 'ok');
      expect(result.checks).toHaveProperty('database');
      expect(result.checks).toHaveProperty('redis');
      expect(result.checks).toHaveProperty('storage');
    });

    it('should return degraded status when database fails', async () => {
      mockPrisma.$queryRaw.mockRejectedValue(new Error('DB connection failed'));

      const result = await controller.check();
      expect(result.status).toBe('degraded');
      expect(result.checks.database.status).toBe('error');
    });
  });
});
