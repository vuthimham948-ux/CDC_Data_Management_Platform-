import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
@Controller('audit')
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'Get all audit logs' })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('action') action?: string,
    @Query('entity') entity?: string,
  ) {
    return this.auditService.findAll(parseInt(page || '1'), parseInt(limit || '50'), { action, entity });
  }

  @Get('entity/:entity/:entityId')
  @ApiOperation({ summary: 'Get audit logs by entity' })
  async findByEntity(
    @Param('entity') entity: string,
    @Param('entityId') entityId: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.auditService.findByEntity(entity, entityId, parseInt(page || '1'), parseInt(limit || '50'));
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get audit logs by user' })
  async findByUser(@Param('userId') userId: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.auditService.findByUser(userId, parseInt(page || '1'), parseInt(limit || '50'));
  }
}
