import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateMetaPixelDto {
  @ApiPropertyOptional({ description: 'New access token (leave empty to keep current)' })
  @IsOptional()
  @IsString()
  accessToken?: string;

  @ApiPropertyOptional({ description: 'Friendly label' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  label?: string;

  @ApiPropertyOptional({ description: 'Test event code' })
  @IsOptional()
  @IsString()
  testEventCode?: string;

  @ApiPropertyOptional({ description: 'Whether this pixel is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Whether this pixel is the default pixel' })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
