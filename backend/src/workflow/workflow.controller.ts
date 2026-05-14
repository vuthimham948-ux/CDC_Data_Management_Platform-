import { Controller, Get, Post, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { WorkflowService } from './workflow.service';
import { CreateApprovalDto, WorkflowQueryDto } from './dto/create-approval.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Workflow & Approvals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workflow')
export class WorkflowController {
  constructor(private workflowService: WorkflowService) {}

  @Post('approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MINISTRY_OFFICER, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Process an approval action' })
  async processApproval(@Body() dto: CreateApprovalDto, @CurrentUser('id') userId: string) {
    return this.workflowService.processApproval(dto, userId);
  }

  @Get('pending')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MINISTRY_OFFICER, UserRole.SUPER_ADMIN, UserRole.ANALYST)
  @ApiOperation({ summary: 'Get all pending approvals' })
  async getPending(@Query() query: WorkflowQueryDto, @CurrentUser('id') userId: string) {
    return this.workflowService.getPendingApprovals(userId, query);
  }

  @Get('history/:projectType/:projectId')
  @ApiOperation({ summary: 'Get workflow history for a project' })
  async getHistory(@Param('projectType') projectType: string, @Param('projectId') projectId: string) {
    return this.workflowService.getWorkflowHistory(projectId, projectType);
  }
}
