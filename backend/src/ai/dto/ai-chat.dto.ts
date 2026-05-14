import { IsString, IsOptional, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AiChatDto {
  @ApiProperty({ example: 'What are the top investment sectors in Cambodia?' })
  @IsString()
  message: string;

  @ApiPropertyOptional({ example: 'investment' })
  @IsOptional()
  @IsString()
  context?: string;

  @ApiPropertyOptional({ example: [] })
  @IsOptional()
  @IsArray()
  history?: { role: string; content: string }[];
}

export class AiInsightsDto {
  @ApiPropertyOptional({ example: 'investment' })
  @IsOptional()
  @IsString()
  type?: string;
}
