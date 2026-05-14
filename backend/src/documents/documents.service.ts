import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { AuditService } from '../audit/audit.service';
import { DocumentCategory } from '@prisma/client';
import { DocumentQueryDto } from './dto/create-document.dto';
import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private readonly uploadDir = process.env.UPLOAD_DIR || './uploads';

  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {
    if (!fsSync.existsSync(this.uploadDir)) {
      fsSync.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(
    file: Express.Multer.File,
    category: DocumentCategory,
    userId: string,
    investmentProjectId?: string,
    odaProjectId?: string,
    description?: string,
    accessLevel?: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const storedName = `${uuidv4()}${path.extname(file.originalname)}`;
    const filePath = path.join(this.uploadDir, storedName);

    await fs.writeFile(filePath, file.buffer);

    const checksum = createHash('sha256').update(file.buffer).digest('hex');

    const document = await this.prisma.document.create({
      data: {
        originalName: file.originalname,
        storedName,
        mimeType: file.mimetype,
        size: file.size,
        category: category || 'OTHER',
        description,
        version: 1,
        isEncrypted: false,
        accessLevel: accessLevel || 'CONFIDENTIAL',
        checksum,
        uploaderId: userId,
        investmentProjectId: investmentProjectId || null,
        odaProjectId: odaProjectId || null,
      },
      include: {
        uploader: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });

    await this.auditService.log({
      action: 'DOCUMENT_UPLOADED',
      entity: 'Document',
      entityId: document.id,
      userId,
      newValues: {
        originalName: document.originalName,
        category: document.category,
        size: document.size,
      },
    });

    this.logger.log(`Document uploaded: ${document.originalName} by user ${userId}`);
    return document;
  }

  async findAll(query: DocumentQueryDto, userId: string, userRole: string) {
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.category) where.category = query.category;
    if (query.investmentProjectId) where.investmentProjectId = query.investmentProjectId;
    if (query.odaProjectId) where.odaProjectId = query.odaProjectId;

    if (userRole === 'INVESTOR') {
      where.uploaderId = userId;
    }

    const [documents, total] = await Promise.all([
      this.prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          uploader: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      }),
      this.prisma.document.count({ where }),
    ]);

    return { data: documents, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        uploader: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    });

    if (!document) throw new NotFoundException('Document not found');
    return document;
  }

  async download(id: string) {
    const document = await this.findById(id);
    const filePath = path.join(this.uploadDir, document.storedName);

    try {
      await fs.access(filePath);
    } catch {
      throw new NotFoundException('File not found on storage');
    }

    return {
      document,
      stream: fsSync.createReadStream(filePath),
    };
  }

  async delete(id: string, userId: string) {
    const document = await this.findById(id);

    const filePath = path.join(this.uploadDir, document.storedName);
    try {
      await fs.unlink(filePath);
    } catch {
      // file may already be deleted
    }

    await this.prisma.document.delete({ where: { id } });

    await this.auditService.log({
      action: 'DOCUMENT_DELETED',
      entity: 'Document',
      entityId: id,
      userId,
      previousValues: { originalName: document.originalName, storedName: document.storedName },
    });

    this.logger.log(`Document deleted: ${document.originalName}`);
    return { deleted: true };
  }
}
