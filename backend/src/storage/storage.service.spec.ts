import { Test, TestingModule } from '@nestjs/testing';
import { StorageService } from './storage.service';
import * as fs from 'fs/promises';
import * as path from 'path';

jest.mock('fs/promises');

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(async () => {
    delete process.env.MINIO_ENDPOINT;
    delete process.env.MINIO_ACCESS_KEY;
    delete process.env.MINIO_SECRET_KEY;

    const module: TestingModule = await Test.createTestingModule({
      providers: [StorageService],
    }).compile();

    service = module.get<StorageService>(StorageService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('computeChecksum', () => {
    it('should return a SHA-256 hex string', () => {
      const buffer = Buffer.from('test data');
      const checksum = service.computeChecksum(buffer);
      expect(checksum).toHaveLength(64);
      expect(checksum).toMatch(/^[a-f0-9]{64}$/);
    });

    it('should be deterministic', () => {
      const buffer = Buffer.from('test data');
      const hash1 = service.computeChecksum(buffer);
      const hash2 = service.computeChecksum(buffer);
      expect(hash1).toBe(hash2);
    });
  });

  describe('save', () => {
    it('should save file locally when S3 is not configured', async () => {
      (fs.access as jest.Mock).mockRejectedValue(new Error('Not found'));
      (fs.mkdir as jest.Mock).mockResolvedValue(undefined);
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);

      const result = await service.save('test.txt', Buffer.from('hello'));

      expect(result).toBe('test.txt');
      expect(fs.writeFile).toHaveBeenCalled();
    });
  });
});
