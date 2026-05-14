import { Controller, Post, Get, Param, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { AiChatDto } from './dto/ai-chat.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('AI Assistant')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('chat')
  @ApiOperation({ summary: 'Chat with AI assistant about platform data' })
  async chat(@Body() dto: AiChatDto, @CurrentUser() user: any) {
    return this.aiService.chat(dto);
  }

  @Get('insights')
  @ApiOperation({ summary: 'Get AI-generated insights about platform data' })
  async getInsights(@Query('type') type?: string) {
    return this.aiService.getInsights(type);
  }

  @Get('analyze/:projectType/:id')
  @ApiOperation({ summary: 'Get AI analysis of a specific project' })
  async analyzeProject(@Param('projectType') projectType: string, @Param('id') id: string) {
    return this.aiService.analyzeProject(id, projectType as 'investment' | 'oda');
  }
}
