import { Test, TestingModule } from '@nestjs/testing';
import { SettingsService } from './settings.service';
import { PrismaService } from '../config/prisma.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let prisma: PrismaService;

  const mockPrisma = {
    systemSetting: {
      findMany: jest.fn(),
      upsert: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SettingsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<SettingsService>(SettingsService);
    prisma = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return all settings as key-value map', async () => {
      const settings = [
        { key: 'site_name', value: { en: 'CDC Platform' } },
        { key: 'maintenance_mode', value: false },
      ];
      mockPrisma.systemSetting.findMany.mockResolvedValue(settings);

      const result = await service.getAll();

      expect(result).toEqual({
        site_name: { en: 'CDC Platform' },
        maintenance_mode: false,
      });
    });

    it('should return empty object when no settings', async () => {
      mockPrisma.systemSetting.findMany.mockResolvedValue([]);

      const result = await service.getAll();

      expect(result).toEqual({});
    });
  });

  describe('update', () => {
    it('should upsert multiple settings', async () => {
      mockPrisma.systemSetting.upsert.mockResolvedValue({});

      const result = await service.update({
        site_name: { en: 'CDC Platform' },
        maintenance_mode: false,
      });

      expect(mockPrisma.systemSetting.upsert).toHaveBeenCalledTimes(2);
      expect(result.success).toBe(true);
    });
  });

  describe('clearCache', () => {
    it('should return success', async () => {
      const result = await service.clearCache();
      expect(result.success).toBe(true);
    });
  });
});
