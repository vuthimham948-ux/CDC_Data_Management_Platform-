import { Controller, Post, Get, Body, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MfaService } from './mfa.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Multi-Factor Authentication')
@Controller('mfa')
export class MfaController {
  constructor(private mfaService: MfaService) {}

  @Post('setup')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initialize MFA setup' })
  async setup(@CurrentUser('id') userId: string) {
    return this.mfaService.enableMfa(userId);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify and enable MFA' })
  async verify(@Body('userId') userId: string, @Body('token') token: string) {
    const ok = await this.mfaService.verifyAndEnable(userId, token);
    return { verified: ok, message: ok ? 'MFA enabled' : 'Invalid token' };
  }

  @Post('authenticate')
  @Public()
  @ApiOperation({ summary: 'Verify MFA during login' })
  async authenticate(@Body('userId') userId: string, @Body('token') token: string) {
    const ok = await this.mfaService.verify(userId, token);
    if (!ok) throw new UnauthorizedException('Invalid MFA token');
    return { verified: true };
  }

  @Post('disable')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Disable MFA' })
  async disable(@CurrentUser('id') userId: string) {
    await this.mfaService.disable(userId);
    return { message: 'MFA disabled' };
  }

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if MFA is enabled' })
  async status(@CurrentUser('id') userId: string) {
    const enabled = await this.mfaService.isMfaEnabled(userId);
    return { enabled };
  }
}
