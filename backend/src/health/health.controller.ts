import { Controller, Get, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../config/prisma.service';
import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private prisma: PrismaService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'System health check' })
  async check() {
    const dbStatus = await this.checkDatabase();
    const redisStatus = await this.checkRedis();
    const storageStatus = this.checkStorage();

    const allOk = dbStatus.status === 'ok' && redisStatus.status === 'ok';

    return {
      status: allOk ? 'ok' : 'degraded',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      checks: {
        database: dbStatus,
        redis: redisStatus,
        storage: storageStatus,
      },
    };
  }

  private async checkDatabase(): Promise<{ status: string; latency?: number; error?: string }> {
    try {
      const start = Date.now();
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', latency: Date.now() - start };
    } catch (err: any) {
      this.logger.error(`Database health check failed: ${err.message}`);
      return { status: 'error', error: err.message };
    }
  }

  private async checkRedis(): Promise<{ status: string; latency?: number; error?: string }> {
    return new Promise((resolve) => {
      const host = process.env.REDIS_HOST || 'localhost';
      const port = parseInt(process.env.REDIS_PORT || '6379', 10);
      const start = Date.now();
      const socket = new net.Socket();

      socket.setTimeout(3000);

      socket.on('connect', () => {
        socket.destroy();
        resolve({ status: 'ok', latency: Date.now() - start });
      });

      socket.on('error', (err) => {
        socket.destroy();
        resolve({ status: 'error', error: err.message });
      });

      socket.on('timeout', () => {
        socket.destroy();
        resolve({ status: 'error', error: 'Connection timed out' });
      });

      socket.connect(port, host);
    });
  }

  private checkStorage(): { status: string; usedPercent: number; freeBytes: number; totalBytes: number } {
    try {
      const uploadDir = path.resolve(process.env.UPLOAD_DIR || './uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const stats = fs.statfsSync(uploadDir);
      const free = stats.bfree * stats.bsize;
      const total = stats.blocks * stats.bsize;
      const used = total - free;
      const usedPercent = total > 0 ? Math.round((used / total) * 100) : 0;

      return {
        status: usedPercent < 90 ? 'ok' : 'warning',
        usedPercent,
        freeBytes: free,
        totalBytes: total,
      };
    } catch (err: any) {
      this.logger.error(`Storage health check failed: ${err.message}`);
      return { status: 'error', usedPercent: 0, freeBytes: 0, totalBytes: 0 };
    }
  }
}
