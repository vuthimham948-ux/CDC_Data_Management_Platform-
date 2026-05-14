import { Controller, Get, Post, Patch, Param, Query, UseGuards, Res, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Response, Request } from 'express';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import * as jwt from 'jsonwebtoken';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get my notifications' })
  async getMyNotifications(
    @CurrentUser('id') userId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notificationsService.findByUser(userId, parseInt(page || '1'), parseInt(limit || '50'));
  }

  @Get('unread-count')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get unread notification count' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    return this.notificationsService.getUnreadCount(userId);
  }

  @Get('stream')
  @ApiOperation({ summary: 'SSE stream for real-time notifications' })
  streamNotifications(@Req() req: Request, @Res() res: Response) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const secret = process.env.JWT_SECRET || 'cdc-platform-jwt-secret';
    let userId: string | null = null;

    try {
      const token = (req.query.token as string) || req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        const payload = jwt.verify(token, secret) as jwt.JwtPayload;
        userId = payload.sub as string;
      }
    } catch {}

    if (!userId) {
      res.write(`data: ${JSON.stringify({ error: 'Unauthorized' })}\n\n`);
      res.end();
      return;
    }

    let lastCount = -1;

    const pollInterval = setInterval(async () => {
      try {
        const result = await this.notificationsService.getUnreadCount(userId!);
        const count = result.count ?? 0;
        if (count !== lastCount) {
          lastCount = count;
          const notifications = await this.notificationsService.findByUser(userId!, 1, 10);
          res.write(
            `data: ${JSON.stringify({ unreadCount: count, notifications: notifications.data.slice(0, 5) })}\n\n`,
          );
        } else {
          res.write(`data: ${JSON.stringify({ unreadCount: count })}\n\n`);
        }
      } catch {
        res.write(`data: ${JSON.stringify({ error: 'Polling failed' })}\n\n`);
      }
    }, 5000);

    req.on('close', () => {
      clearInterval(pollInterval);
      res.end();
    });
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get notification by ID' })
  async getById(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.notificationsService.findById(id, userId);
  }

  @Patch(':id/read')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mark notification as read' })
  async markAsRead(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.notificationsService.markAsRead(id, userId);
  }

  @Post('mark-all-read')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mark all notifications as read' })
  async markAllAsRead(@CurrentUser('id') userId: string) {
    return this.notificationsService.markAllAsRead(userId);
  }
}
