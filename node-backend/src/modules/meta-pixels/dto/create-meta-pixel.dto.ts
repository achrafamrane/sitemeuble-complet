import { IsString, IsNotEmpty, Matches, IsOptional, IsBoolean, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMetaPixelDto {
  @ApiProperty({ description: 'Numeric Meta Pixel ID', example: '123456789012345' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{10,25}$/, { message: 'Pixel ID must be a numeric string between 10 and 25 digits' })
  pixelId: string;

  @ApiProperty({ description: 'Meta Graph API System User Access Token' })
  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @ApiProperty({ description: 'Friendly label for this pixel campaign', example: 'Summer Campaign Pixel' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @ApiPropertyOptional({ description: 'Optional test event code from Events Manager', example: 'TEST12345' })
  @IsOptional()
  @IsString()
  testEventCode?: string;

  @ApiPropertyOptional({ description: 'Whether this pixel is active for tracking', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Whether this pixel is the default pixel when none is specified', default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
