import { Controller, Get, Post, Body, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TelegramService } from './telegram.service';
import { SetBotTokenDto } from './dto/telegram.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Telegram Bot')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('telegram')
export class TelegramController {
  private readonly logger = new Logger(TelegramController.name);

  constructor(private telegramService: TelegramService) {}

  @Get('config')
  @ApiOperation({ summary: 'Get Telegram configuration for current user' })
  async getConfig(@CurrentUser('id') userId: string) {
    return this.telegramService.getConfig(userId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get Telegram bot statistics' })
  async getStats() {
    return this.telegramService.getStats();
  }

  @Post('token')
  @ApiOperation({ summary: 'Set or update Telegram bot token' })
  async setToken(@Body() dto: SetBotTokenDto) {
    return this.telegramService.setBotToken(dto.token);
  }

  @Post('broadcast')
  @ApiOperation({ summary: 'Send broadcast message to all subscribers' })
  async broadcast(@Body() body: { message: string }) {
    await this.telegramService.sendBroadcast(body.message);
    return { success: true };
  }
}
