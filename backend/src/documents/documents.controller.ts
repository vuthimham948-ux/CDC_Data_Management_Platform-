import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { DocumentsService } from './documents.service';
import { DocumentCategory } from '@prisma/client';
import { DocumentQueryDto } from './dto/create-document.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a document' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body('category') category: DocumentCategory,
    @Body('description') description: string,
    @Body('investmentProjectId') investmentProjectId: string,
    @Body('odaProjectId') odaProjectId: string,
    @Body('accessLevel') accessLevel: string,
    @CurrentUser() user: any,
  ) {
    return this.documentsService.upload(
      file,
      category,
      user.id,
      investmentProjectId,
      odaProjectId,
      description,
      accessLevel,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List documents' })
  async findAll(@Query() query: DocumentQueryDto, @CurrentUser() user: any) {
    return this.documentsService.findAll(query, user.id, user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document metadata' })
  async findById(@Param('id') id: string) {
    return this.documentsService.findById(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download document' })
  async download(@Param('id') id: string, @Res() res: Response) {
    const { document, stream } = await this.documentsService.download(id);
    res.setHeader('Content-Type', document.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${document.originalName}"`);
    res.setHeader('Content-Length', document.size);
    stream.pipe(res);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete document' })
  async delete(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.delete(id, userId);
  }
}
