import { IsString, IsOptional, IsEnum, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Sector, InvestmentType, Province } from '@prisma/client';

export class CreateInvestmentDto {
  @ApiProperty({ example: 'Special Economic Zone Development' })
  @IsString()
  titleEn: string;

  @ApiPropertyOptional({ example: 'អភិវឌ្ឍន៍តំបន់សេដ្ឋកិច្ចពិសេស' })
  @IsOptional()
  @IsString()
  titleKh?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: Sector, example: 'INDUSTRY' })
  @IsEnum(Sector)
  sector: Sector;

  @ApiPropertyOptional({ example: 'Garment & Textile' })
  @IsOptional()
  @IsString()
  subSector?: string;

  @ApiProperty({ enum: InvestmentType, example: 'FOREIGN_DIRECT' })
  @IsEnum(InvestmentType)
  investmentType: InvestmentType;

  @ApiProperty({ example: 50000000 })
  @IsNumber()
  @Min(0)
  totalInvestment: number;

  @ApiPropertyOptional({ example: 'China' })
  @IsOptional()
  @IsString()
  capitalSource?: string;

  @ApiProperty({ enum: Province, example: 'PREAH_SIHANOUK' })
  @IsEnum(Province)
  province: Province;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commune?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;
}

export class UpdateInvestmentDto {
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

  @ApiPropertyOptional({ enum: Sector })
  @IsOptional()
  @IsEnum(Sector)
  sector?: Sector;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subSector?: string;

  @ApiPropertyOptional({ enum: InvestmentType })
  @IsOptional()
  @IsEnum(InvestmentType)
  investmentType?: InvestmentType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalInvestment?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  capitalSource?: string;

  @ApiPropertyOptional({ enum: Province })
  @IsOptional()
  @IsEnum(Province)
  province?: Province;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  commune?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;
}

export class InvestmentQueryDto {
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

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: string;
}
