import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CalendarService } from './calendar.service';
import { CreateCalendarEventDto, UpdateCalendarEventDto, CalendarQueryDto } from './dto/create-calendar-event.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Calendar')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('calendar')
export class CalendarController {
  constructor(private calendarService: CalendarService) {}

  @Post()
  @ApiOperation({ summary: 'Create calendar event' })
  async create(@Body() dto: CreateCalendarEventDto, @CurrentUser('id') userId: string) {
    return this.calendarService.create(dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List calendar events' })
  async findAll(@Query() query: CalendarQueryDto) {
    return this.calendarService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get event by ID' })
  async findById(@Param('id') id: string) {
    return this.calendarService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update calendar event' })
  async update(@Param('id') id: string, @Body() dto: UpdateCalendarEventDto) {
    return this.calendarService.update(id, dto);
  }
}
