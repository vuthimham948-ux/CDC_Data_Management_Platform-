import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { InvestmentService } from './investment.service';
import { CreateInvestmentDto, UpdateInvestmentDto, InvestmentQueryDto } from './dto/create-investment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Investment Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('investments')
export class InvestmentController {
  constructor(private investmentService: InvestmentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new investment project' })
  async create(@Body() dto: CreateInvestmentDto, @CurrentUser() user: any) {
    return this.investmentService.create(dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List investment projects' })
  async findAll(@Query() query: InvestmentQueryDto, @CurrentUser() user: any) {
    return this.investmentService.findAll(query, user.id, user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get investment project by ID' })
  async findById(@Param('id') id: string, @CurrentUser() user: any) {
    return this.investmentService.findById(id, user.id, user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update investment project' })
  async update(@Param('id') id: string, @Body() dto: UpdateInvestmentDto, @CurrentUser() user: any) {
    return this.investmentService.update(id, dto, user.id, user.role);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit project for approval workflow' })
  async submit(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.investmentService.submit(id, userId);
  }
}
