import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../config/prisma.service';

describe('DocumentsService', () => {
  let service: DocumentsService;
  let prisma: any;

  const mockDocument = {
    id: 'doc-1',
    originalName: 'test.pdf',
    storedName: 'abc123-test.pdf',
    mimeType: 'application/pdf',
    size: 1024,
    category: 'PROJECT_PROPOSAL',
    version: 1,
    checksum: 'sha256hash',
    uploaderId: 'user-1',
    investmentProjectId: 'proj-1',
    odaProjectId: null,
    description: null,
    accessLevel: 'CONFIDENTIAL',
    isEncrypted: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    uploader: { id: 'user-1', firstName: 'Test', lastName: 'User' },
  };

  const mockPrisma = {
    document: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AuditService, useValue: { log: jest.fn() } },
      ],
    }).compile();

    service = module.get<DocumentsService>(DocumentsService);
    prisma = module.get(PrismaService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated documents', async () => {
      mockPrisma.document.findMany.mockResolvedValue([mockDocument]);
      mockPrisma.document.count.mockResolvedValue(1);

      const result = await service.findAll({}, 'user-1', 'ADMIN');
      expect(result.data).toHaveLength(1);
    });
  });

  describe('findById', () => {
    it('should return document by id', async () => {
      mockPrisma.document.findUnique.mockResolvedValue(mockDocument);

      const result = await service.findById('doc-1');
      expect(result).toHaveProperty('originalName', 'test.pdf');
    });

    it('should throw NotFoundException', async () => {
      mockPrisma.document.findUnique.mockResolvedValue(null);

      await expect(service.findById('unknown')).rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('should delete document', async () => {
      mockPrisma.document.findUnique.mockResolvedValue(mockDocument);
      mockPrisma.document.delete.mockResolvedValue(mockDocument);

      const result = await service.delete('doc-1', 'user-1');
      expect(result).toEqual({ deleted: true });
    });
  });
});
