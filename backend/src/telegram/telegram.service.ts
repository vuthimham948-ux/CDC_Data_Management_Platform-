import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';

@Injectable()
export class TelegramService implements OnModuleInit {
  private readonly logger = new Logger(TelegramService.name);
  private bot: any = null;
  private subscribers: Map<string, string[]> = new Map();

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    await this.loadSubscribers();
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token) {
      await this.startBot(token);
    } else {
      this.logger.warn('TELEGRAM_BOT_TOKEN not set. Telegram bot not started.');
    }
  }

  private async loadSubscribers() {
    try {
      const configs = await this.prisma.telegramConfig.findMany({
        where: { isActive: true },
      });
      for (const cfg of configs) {
        const existing = this.subscribers.get(cfg.userId) || [];
        if (!existing.includes(cfg.chatId)) {
          existing.push(cfg.chatId);
        }
        this.subscribers.set(cfg.userId, existing);
      }
      this.logger.log(`Loaded ${configs.length} telegram subscribers`);
    } catch {
      this.logger.warn('Failed to load telegram subscribers');
    }
  }

  private async startBot(token: string) {
    try {
      const { Telegraf } = await import('telegraf');
      this.bot = new Telegraf(token);

      this.bot.start((ctx: any) => {
        ctx.reply(
          'Welcome to the CDC Data Management Platform Bot!\n\n' +
            'Available commands:\n' +
            '/stats - Get platform statistics\n' +
            '/projects - List recent projects\n' +
            '/project <id> - Get project details\n' +
            '/subscribe <email> - Link your account\n' +
            '/unsubscribe - Stop notifications\n' +
            '/help - Show this message',
        );
      });

      this.bot.help((ctx: any) => {
        ctx.reply(
          'CDC Platform Bot Help:\n\n' +
            '/stats - Investment & ODA statistics\n' +
            '/projects - Recent project listings\n' +
            '/project INV-XXX - Project details\n' +
            '/subscribe your@email.com - Get notifications\n' +
            '/unsubscribe - Stop notifications',
        );
      });

      this.bot.command('stats', async (ctx: any) => {
        try {
          const [investCount, odaCount, totalFdi, totalOda] = await Promise.all([
            this.prisma.investmentProject.count(),
            this.prisma.oDAProject.count(),
            this.prisma.investmentProject.aggregate({
              where: { investmentType: 'FOREIGN_DIRECT' },
              _sum: { totalInvestment: true },
            }),
            this.prisma.oDAProject.aggregate({
              _sum: { fundingAmount: true },
            }),
          ]);

          ctx.reply(
            `📊 CDC Platform Statistics:\n\n` +
              `📈 Investment Projects: ${investCount}\n` +
              `💰 Total FDI: $${Number(totalFdi._sum.totalInvestment || 0).toLocaleString()}\n` +
              `🤝 ODA Projects: ${odaCount}\n` +
              `💵 Total ODA Funding: $${Number(totalOda._sum.fundingAmount || 0).toLocaleString()}`,
          );
        } catch {
          ctx.reply('Failed to fetch statistics. Please try again later.');
        }
      });

      this.bot.command('projects', async (ctx: any) => {
        try {
          const projects = await this.prisma.investmentProject.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { projectId: true, titleEn: true, status: true, totalInvestment: true },
          });

          let msg = '📋 Recent Investment Projects:\n\n';
          for (const p of projects) {
            msg += `• ${p.projectId}: ${p.titleEn}\n  Status: ${p.status} | $${Number(p.totalInvestment).toLocaleString()}\n\n`;
          }
          ctx.reply(msg);
        } catch {
          ctx.reply('Failed to fetch projects.');
        }
      });

      this.bot.command('project', async (ctx: any) => {
        const projectId = ctx.message.text.split(' ').slice(1).join(' ');
        if (!projectId) {
          ctx.reply('Usage: /project INV-XXX');
          return;
        }

        try {
          const project = await this.prisma.investmentProject.findFirst({
            where: { projectId: { contains: projectId, mode: 'insensitive' } },
            include: { investor: { select: { firstName: true, lastName: true, organization: true } } },
          });

          if (!project) {
            ctx.reply(`Project "${projectId}" not found.`);
            return;
          }

          ctx.reply(
            `📄 Project: ${project.projectId}\n` +
              `Title: ${project.titleEn}\n` +
              `Sector: ${project.sector}\n` +
              `Investment: $${Number(project.totalInvestment).toLocaleString()}\n` +
              `Province: ${project.province}\n` +
              `Status: ${project.status}\n` +
              `Investor: ${project.investor.firstName} ${project.investor.lastName} (${project.investor.organization || 'N/A'})`,
          );
        } catch {
          ctx.reply('Error fetching project details.');
        }
      });

      this.bot.command('subscribe', async (ctx: any) => {
        const email = ctx.message.text.split(' ').slice(1).join(' ').trim();
        if (!email) {
          ctx.reply('Please provide your registered email: /subscribe your@email.com');
          return;
        }

        try {
          const user = await this.prisma.user.findUnique({ where: { email } });
          if (!user) {
            ctx.reply('No account found with this email. Please use the email you registered with.');
            return;
          }

          const chatId = ctx.chat.id.toString();
          await this.prisma.telegramConfig.upsert({
            where: { userId_chatId: { userId: user.id, chatId } },
            update: { isActive: true },
            create: {
              userId: user.id,
              chatId,
              username: ctx.from?.username || '',
              isActive: true,
            },
          });

          const existing = this.subscribers.get(user.id) || [];
          if (!existing.includes(chatId)) {
            existing.push(chatId);
          }
          this.subscribers.set(user.id, existing);

          ctx.reply(`✅ Successfully subscribed! You will now receive notifications for account: ${user.email}`);
        } catch {
          ctx.reply('Failed to subscribe. Please ensure your email is correct.');
        }
      });

      this.bot.command('unsubscribe', async (ctx: any) => {
        const chatId = ctx.chat.id.toString();
        try {
          await this.prisma.telegramConfig.updateMany({
            where: { chatId },
            data: { isActive: false },
          });

          for (const [userId, chats] of this.subscribers.entries()) {
            this.subscribers.set(
              userId,
              chats.filter((c) => c !== chatId),
            );
          }

          ctx.reply('✅ You have been unsubscribed from notifications.');
        } catch {
          ctx.reply('Failed to unsubscribe.');
        }
      });

      this.bot.launch();
      this.logger.log('Telegram bot started successfully');
    } catch (error: any) {
      this.logger.error(`Failed to start Telegram bot: ${error.message}`);
    }
  }

  async sendNotification(userId: string, title: string, message: string) {
    const chatIds = this.subscribers.get(userId);
    if (!chatIds?.length) return;

    for (const chatId of chatIds) {
      try {
        await this.bot?.telegram.sendMessage(chatId, `🔔 ${title}\n\n${message}`);
      } catch (error: any) {
        this.logger.error(`Failed to send Telegram notification to ${chatId}: ${error.message}`);
      }
    }
  }

  async sendBroadcast(message: string) {
    const allChatIds = new Set<string>();
    for (const chats of this.subscribers.values()) {
      for (const chatId of chats) {
        allChatIds.add(chatId);
      }
    }

    for (const chatId of allChatIds) {
      try {
        await this.bot?.telegram.sendMessage(chatId, `📢 ${message}`);
      } catch {
        // skip failed
      }
    }
  }

  async getConfig(userId: string) {
    const configs = await this.prisma.telegramConfig.findMany({
      where: { userId },
    });
    return configs;
  }

  async getStats() {
    const [totalSubscribers, activeSubscribers] = await Promise.all([
      this.prisma.telegramConfig.count(),
      this.prisma.telegramConfig.count({ where: { isActive: true } }),
    ]);
    return { totalSubscribers, activeSubscribers, botRunning: !!this.bot };
  }

  async setBotToken(token: string) {
    if (this.bot) {
      try {
        this.bot.stop();
      } catch {
        // ignore
      }
    }
    await this.startBot(token);
    return { success: true, message: 'Bot restarted with new token' };
  }

  async stop() {
    if (this.bot) {
      try {
        this.bot.stop();
        this.bot = null;
      } catch {
        // ignore
      }
    }
  }
}
