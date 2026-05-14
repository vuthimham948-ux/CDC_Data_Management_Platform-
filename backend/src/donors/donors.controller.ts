import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DonorsService } from './donors.service';
import { CreateDonorDto, UpdateDonorDto, DonorQueryDto } from './dto/create-donor.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Donors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('donors')
export class DonorsController {
  constructor(private donorsService: DonorsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a donor' })
  async create(@Body() dto: CreateDonorDto, @CurrentUser('id') userId: string) {
    return this.donorsService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List donors' })
  async findAll(@Query() query: DonorQueryDto) {
    return this.donorsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get donor by ID' })
  async findById(@Param('id') id: string) {
    return this.donorsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update donor' })
  async update(@Param('id') id: string, @Body() dto: UpdateDonorDto) {
    return this.donorsService.update(id, dto);
  }
}
