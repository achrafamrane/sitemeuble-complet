import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'Username or email of the user', required: false })
  @IsOptional()
  @IsString()
  emailOrUsername?: string;

  @ApiProperty({ description: 'Username of the user', required: false })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({ description: 'Email of the user', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: 'Password of the user' })
  @IsNotEmpty()
  @IsString()
  password: string;
}
