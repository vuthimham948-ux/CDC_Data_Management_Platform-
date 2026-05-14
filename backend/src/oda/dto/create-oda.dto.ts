import { IsString, IsOptional, IsEnum, IsNumber, IsDateString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Sector, Province, ODAStatus } from '@prisma/client';

export class CreateOdaDto {
  @ApiProperty({ example: 'Rural Infrastructure Development Program' })
  @IsString()
  titleEn: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  titleKh?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'World Bank' })
  @IsString()
  donorName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  donorContact?: string;

  @ApiProperty({ example: 10000000 })
  @IsNumber()
  @Min(0)
  fundingAmount: number;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  @IsString()
  fundingCurrency?: string;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty()
  @IsDateString()
  endDate: string;

  @ApiProperty({ enum: Province, example: 'BATTAMBANG' })
  @IsEnum(Province)
  province: Province;

  @ApiProperty({ enum: Sector, example: 'INFRASTRUCTURE' })
  @IsEnum(Sector)
  sector: Sector;

  @ApiProperty({ example: 'Ministry of Rural Development' })
  @IsString()
  implementingAgency: string;

  @ApiPropertyOptional({ enum: ODAStatus })
  @IsOptional()
  @IsEnum(ODAStatus)
  status?: ODAStatus;
}

export class UpdateOdaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  titleEn?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  titleKh?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  donorName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  donorContact?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  fundingAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fundingCurrency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  disbursedAmount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ enum: ODAStatus })
  @IsOptional()
  @IsEnum(ODAStatus)
  status?: ODAStatus;

  @ApiPropertyOptional({ enum: Province })
  @IsOptional()
  @IsEnum(Province)
  province?: Province;

  @ApiPropertyOptional({ enum: Sector })
  @IsOptional()
  @IsEnum(Sector)
  sector?: Sector;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  implementingAgency?: string;
}

export class OdaQueryDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  sector?: string;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  page?: string;

  @IsOptional()
  @IsString()
  limit?: string;
}
