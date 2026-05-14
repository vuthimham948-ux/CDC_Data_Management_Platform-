import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../config/prisma.service';
import { AiChatDto } from './dto/ai-chat.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private prisma: PrismaService) {}

  async chat(dto: AiChatDto) {
    const platformContext = await this.buildPlatformContext(dto.context);

    const systemPrompt = `You are an AI assistant for the CDC (Council for the Development of Cambodia) Data Management Platform. 
You help government officials, investors, and analysts understand investment and ODA data.

Current platform context:
${platformContext}

Answer questions concisely and accurately using the data provided. If you don't know something, say so.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(dto.history || []),
      { role: 'user', content: dto.message },
    ];

    try {
      const response = await this.callAiApi(messages);
      return { message: response };
    } catch (error: any) {
      this.logger.error(`AI chat failed: ${error.message}`);
      return { message: this.fallbackResponse(dto.message) };
    }
  }

  async getInsights(type?: string) {
    const dashboard = await this.getDashboardMetrics();

    let prompt = 'Generate key insights from the following CDC platform data:\n';
    prompt += JSON.stringify(dashboard, null, 2);
    prompt += '\n\nProvide 3-5 concise, actionable insights about Cambodia investment and ODA trends.';

    try {
      const response = await this.callAiApi([
        { role: 'system', content: 'You are a data analyst for the CDC Cambodia platform. Provide concise insights.' },
        { role: 'user', content: prompt },
      ]);
      return { insights: response, data: dashboard };
    } catch (error: any) {
      this.logger.error(`AI insights failed: ${error.message}`);
      return { insights: this.fallbackInsights(dashboard), data: dashboard };
    }
  }

  async analyzeProject(projectId: string, type: 'investment' | 'oda') {
    let project: any;

    if (type === 'investment') {
      project = await this.prisma.investmentProject.findUnique({
        where: { id: projectId },
        include: { investor: { select: { firstName: true, lastName: true, organization: true } } },
      });
    } else {
      project = await this.prisma.oDAProject.findUnique({
        where: { id: projectId },
        include: { donor: { select: { firstName: true, lastName: true, organization: true } } },
      });
    }

    if (!project) {
      return { message: 'Project not found' };
    }

    const prompt = `Analyze this ${type} project in Cambodia:
${JSON.stringify(project, null, 2)}

Provide: 1) Key strengths 2) Potential risks 3) Recommendations 4) Risk score (1-10)`;

    try {
      const response = await this.callAiApi([
        { role: 'system', content: 'You are an investment analyst for CDC Cambodia.' },
        { role: 'user', content: prompt },
      ]);
      return { analysis: response, project };
    } catch (error: any) {
      this.logger.error(`AI project analysis failed: ${error.message}`);
      return { analysis: `Analysis unavailable. Project: ${project.titleEn} (${project.status})`, project };
    }
  }

  private async callAiApi(messages: { role: string; content: string }[]): Promise<string> {
    const apiKey = process.env.AI_API_KEY;
    const apiUrl = process.env.AI_API_URL || 'https://api.anthropic.com/v1/messages';

    if (!apiKey) {
      return this.fallbackResponse(messages[messages.length - 1]?.content || '');
    }

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'claude-3-haiku-20240307',
          max_tokens: 1024,
          messages: messages.filter((m) => m.role !== 'system'),
          system: messages.find((m) => m.role === 'system')?.content,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI API error: ${response.status}`);
      }

      const data = await response.json();
      return data.content?.[0]?.text || 'No response generated.';
    } catch (error: any) {
      this.logger.warn(`AI API call failed, using fallback: ${error.message}`);
      throw error;
    }
  }

  private async buildPlatformContext(context?: string): Promise<string> {
    const metrics = await this.getDashboardMetrics();

    let ctx = `Total Investment Projects: ${metrics.totalInvestmentProjects}
Total ODA Projects: ${metrics.totalOdaProjects}
Total FDI: $${Number(metrics.totalFdi).toLocaleString()}
Total ODA Funding: $${Number(metrics.totalOdaFunding).toLocaleString()}
`;

    if (context === 'investment' || !context) {
      const bySector = await this.prisma.investmentProject.groupBy({
        by: ['sector'],
        _count: true,
        _sum: { totalInvestment: true },
      });
      ctx += '\nInvestment by Sector:\n';
      for (const s of bySector) {
        ctx += `- ${s.sector}: ${s._count} projects, $${Number(s._sum.totalInvestment || 0).toLocaleString()}\n`;
      }
    }

    return ctx;
  }

  private async getDashboardMetrics() {
    const [totalInvestmentProjects, totalOdaProjects, totalFdi, totalOdaFunding] = await Promise.all([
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

    return {
      totalInvestmentProjects,
      totalOdaProjects,
      totalFdi: totalFdi._sum.totalInvestment || 0,
      totalOdaFunding: totalOdaFunding._sum.fundingAmount || 0,
    };
  }

  private fallbackResponse(message: string): string {
    const msg = message.toLowerCase();
    if (msg.includes('project') || msg.includes('investment')) {
      return 'Based on the CDC platform, investment projects track FDI, local investment, PPP, and joint ventures across 14 sectors and 25 provinces. Please configure an AI API key in your .env file for detailed AI-powered analysis.';
    }
    if (msg.includes('oda') || msg.includes('aid')) {
      return 'ODA projects on the CDC platform track donor-funded development assistance across multiple sectors. Enable the AI API for detailed insights.';
    }
    if (msg.includes('hello') || msg.includes('hi')) {
      return 'Welcome to the CDC Data Management Platform AI Assistant! I can help you analyze investment data, ODA projects, and platform analytics. Configure an AI API key to unlock full capabilities.';
    }
    return 'I am the CDC platform assistant. To provide detailed AI-powered responses, please configure the AI_API_KEY in the environment settings. Currently, I can provide basic information about the platform features.';
  }

  private fallbackInsights(data: any): string {
    return `The CDC platform currently tracks ${data.totalInvestmentProjects} investment projects totaling $${Number(data.totalFdi).toLocaleString()} in FDI and ${data.totalOdaProjects} ODA projects with $${Number(data.totalOdaFunding).toLocaleString()} in funding. Configure an AI API key for detailed AI-driven insights.`;
  }
}
