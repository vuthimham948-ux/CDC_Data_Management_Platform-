import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { createHash } from 'crypto';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private s3Client: any = null;
  private useS3: boolean;

  constructor() {
    this.useS3 = !!(process.env.MINIO_ENDPOINT && process.env.MINIO_ACCESS_KEY && process.env.MINIO_SECRET_KEY);

    if (this.useS3) {
      try {
        const { S3Client } = require('@aws-sdk/client-s3');
        this.s3Client = new S3Client({
          endpoint: `${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT || '9000'}`,
          region: 'us-east-1',
          credentials: {
            accessKeyId: process.env.MINIO_ACCESS_KEY,
            secretAccessKey: process.env.MINIO_SECRET_KEY,
          },
          forcePathStyle: true,
        });
        this.logger.log('S3/MinIO storage client initialized');
      } catch {
        this.logger.warn('@aws-sdk/client-s3 not available, using local filesystem');
        this.useS3 = false;
      }
    } else {
      this.logger.log('Using local filesystem storage');
    }
  }

  async save(filename: string, buffer: Buffer): Promise<string> {
    if (this.useS3 && this.s3Client) {
      return this.saveS3(filename, buffer);
    }
    return this.saveLocal(filename, buffer);
  }

  async delete(storedName: string): Promise<void> {
    if (this.useS3 && this.s3Client) {
      return this.deleteS3(storedName);
    }
    return this.deleteLocal(storedName);
  }

  async getBuffer(storedName: string): Promise<Buffer> {
    if (this.useS3 && this.s3Client) {
      return this.getS3Buffer(storedName);
    }
    return this.getLocalBuffer(storedName);
  }

  computeChecksum(buffer: Buffer): string {
    return createHash('sha256').update(buffer).digest('hex');
  }

  private async saveLocal(filename: string, buffer: Buffer): Promise<string> {
    const uploadDir = path.resolve(process.env.UPLOAD_DIR || './uploads');
    try {
      await fs.access(uploadDir);
    } catch {
      await fs.mkdir(uploadDir, { recursive: true });
    }
    const filePath = path.join(uploadDir, filename);
    await fs.writeFile(filePath, buffer);
    this.logger.log(`File saved locally: ${filename}`);
    return filename;
  }

  private async deleteLocal(storedName: string): Promise<void> {
    const filePath = path.resolve(process.env.UPLOAD_DIR || './uploads', storedName);
    try {
      await fs.unlink(filePath);
    } catch {
      // file may already be deleted
    }
  }

  private async getLocalBuffer(storedName: string): Promise<Buffer> {
    const filePath = path.resolve(process.env.UPLOAD_DIR || './uploads', storedName);
    return fs.readFile(filePath);
  }

  private async saveS3(filename: string, buffer: Buffer): Promise<string> {
    const bucket = process.env.MINIO_BUCKET || 'cdc-documents';
    const { PutObjectCommand } = require('@aws-sdk/client-s3');
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: filename,
        Body: buffer,
      }),
    );
    this.logger.log(`File saved to S3: ${filename}`);
    return filename;
  }

  private async deleteS3(storedName: string): Promise<void> {
    const bucket = process.env.MINIO_BUCKET || 'cdc-documents';
    const { DeleteObjectCommand } = require('@aws-sdk/client-s3');
    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: storedName,
      }),
    );
  }

  private async getS3Buffer(storedName: string): Promise<Buffer> {
    const bucket = process.env.MINIO_BUCKET || 'cdc-documents';
    const { GetObjectCommand } = require('@aws-sdk/client-s3');
    const response = await this.s3Client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: storedName,
      }),
    );
    const chunks: Buffer[] = [];
    for await (const chunk of response.Body) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
}
