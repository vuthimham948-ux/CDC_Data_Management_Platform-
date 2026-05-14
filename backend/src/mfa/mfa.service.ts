import { Injectable, Logger, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { Prisma } from '@prisma/client';
import * as crypto from 'crypto';

function base32Encode(buf: Buffer): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buf.length; i++) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += alphabet[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32Decode(encoded: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const cleaned = encoded.replace(/=+$/, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    const idx = alphabet.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

@Injectable()
export class MfaService {
  private readonly logger = new Logger(MfaService.name);

  constructor(private prisma: PrismaService) {}

  generateSecret(): { secret: string; otpauthUrl: string } {
    const buf = crypto.randomBytes(20);
    const secret = base32Encode(buf);
    const appName = process.env.MFA_APP_NAME || 'CDC Platform';
    const otpauthUrl = `otpauth://totp/${encodeURIComponent(appName)}:user?secret=${secret}&issuer=${encodeURIComponent(appName)}`;
    return { secret, otpauthUrl };
  }

  generateBackupCodes(): string[] {
    const codes: string[] = [];
    for (let i = 0; i < 8; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  async enableMfa(userId: string): Promise<{ secret: string; backupCodes: string[]; otpauthUrl: string }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    const { secret, otpauthUrl } = this.generateSecret();
    const backupCodes = this.generateBackupCodes();

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        mfaSecret: secret,
        mfaBackupCodes: backupCodes,
        mfaEnabled: false,
      },
    });

    return { secret, backupCodes, otpauthUrl };
  }

  async verifyAndEnable(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.mfaSecret) throw new BadRequestException('MFA not initialized');

    const isValid = this.verifyToken(user.mfaSecret, token);
    if (!isValid) return false;

    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaEnabled: true },
    });

    return true;
  }

  async verify(userId: string, token: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.mfaSecret) return false;

    if (this.verifyToken(user.mfaSecret, token)) return true;

    const backupCodes = (user.mfaBackupCodes as string[]) || [];
    if (backupCodes.includes(token)) {
      const filtered = backupCodes.filter((c) => c !== token);
      await this.prisma.user.update({
        where: { id: userId },
        data: { mfaBackupCodes: filtered.length > 0 ? filtered : Prisma.JsonNull },
      });
      return true;
    }

    return false;
  }

  async disable(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: null, mfaBackupCodes: Prisma.JsonNull, mfaEnabled: false },
    });
  }

  async isMfaEnabled(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return user?.mfaEnabled || false;
  }

  private verifyToken(secret: string, token: string): boolean {
    const time = Math.floor(Date.now() / 30000);
    for (let i = -1; i <= 1; i++) {
      const expected = this.generateTOTP(secret, time + i);
      if (expected === token) return true;
    }
    return false;
  }

  private generateTOTP(secret: string, time: number): string {
    const buf = Buffer.alloc(8);
    buf.writeBigInt64BE(BigInt(time), 0);
    const key = base32Decode(secret);
    const hmac = crypto.createHmac('sha1', key).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const code =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);
    return String(code % 1000000).padStart(6, '0');
  }
}
