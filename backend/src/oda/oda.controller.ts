import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { OdaService } from './oda.service';
import { CreateOdaDto, UpdateOdaDto, OdaQueryDto } from './dto/create-oda.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('ODA / Aid Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('oda')
export class OdaController {
  constructor(private odaService: OdaService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new ODA project' })
  async create(@Body() dto: CreateOdaDto, @CurrentUser() user: any) {
    return this.odaService.create(dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List ODA projects' })
  async findAll(@Query() query: OdaQueryDto, @CurrentUser() user: any) {
    return this.odaService.findAll(query, user.id, user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get ODA project by ID' })
  async findById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.odaService.findById(id, user.id, user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update ODA project' })
  async update(@Param('id') id: string, @Body() dto: UpdateOdaDto, @CurrentUser() user: any) {
    return this.odaService.update(id, dto, user.id, user.role);
  }
}
