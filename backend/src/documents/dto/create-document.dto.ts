import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentCategory } from '@prisma/client';

export class CreateDocumentDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;

  @ApiProperty({ enum: DocumentCategory })
  @IsEnum(DocumentCategory)
  category: DocumentCategory;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  investmentProjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  odaProjectId?: string;

  @ApiPropertyOptional({ default: 'CONFIDENTIAL' })
  @IsOptional()
  @IsString()
  accessLevel?: string;
}

export class DocumentQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  investmentProjectId?: string;

  @IsOptional()
  @IsString()
  odaProjectId?: string;

  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;
}
