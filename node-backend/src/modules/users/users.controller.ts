import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  Headers,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthService } from '../auth/auth.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @ApiOperation({ summary: 'Get all users paged' })
  @Get('page')
  getAllUsersPaged(
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('search') search?: string,
  ) {
    return this.usersService.getAllUsersPaged(
      parseInt(page, 10) || 0,
      parseInt(size, 10) || 10,
      search,
    );
  }

  @ApiOperation({ summary: 'Get current user profile / me' })
  @Get(['profile', 'me'])
  getProfile(@Headers('authorization') authHeader?: string) {
    const token = authHeader ? authHeader.replace(/^Bearer\s+/, '') : '';
    return this.authService.getUserProfile(token);
  }

  @ApiOperation({ summary: 'Check if username exists' })
  @Get('check-username')
  checkUsername(@Query('username') username: string) {
    return this.usersService.checkUsername(username);
  }

  @ApiOperation({ summary: 'Check if email exists' })
  @Get('check-email')
  checkEmail(@Query('email') email: string) {
    return this.usersService.checkEmail(email);
  }

  @ApiOperation({ summary: 'Get user by username' })
  @Get('username/:username')
  getUserByUsername(@Param('username') username: string) {
    return this.usersService.getUserByUsername(username);
  }

  @ApiOperation({ summary: 'Get all users' })
  @Get()
  getAllUsers(
    @Query('page') page?: string,
    @Query('size') size?: string,
    @Query('search') search?: string,
  ) {
    if (page !== undefined || size !== undefined) {
      return this.usersService.getAllUsersPaged(
        page ? parseInt(page, 10) : 0,
        size ? parseInt(size, 10) : 10,
        search,
      );
    }
    return this.usersService.getAllUsers(search);
  }

  @ApiOperation({ summary: 'Get user by ID' })
  @Get(':id')
  getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  @ApiOperation({ summary: 'Create user' })
  @Post()
  createUser(@Body() data: any) {
    return this.usersService.createUser(data);
  }

  @ApiOperation({ summary: 'Update user' })
  @Put(':id')
  updateUser(@Param('id') id: string, @Body() data: any) {
    return this.usersService.updateUser(id, data);
  }

  @ApiOperation({ summary: 'Update user status' })
  @Put(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('active') bodyActive?: boolean,
    @Body('isActive') bodyIsActive?: boolean,
    @Query('active') queryActive?: string,
  ) {
    let active: boolean | undefined = undefined;
    if (bodyActive !== undefined) active = bodyActive;
    else if (bodyIsActive !== undefined) active = bodyIsActive;
    else if (queryActive !== undefined) active = queryActive === 'true';

    return this.usersService.updateStatus(id, active);
  }

  @ApiOperation({ summary: 'Toggle user status' })
  @Put(':id/toggle-status')
  toggleStatus(@Param('id') id: string) {
    return this.usersService.updateStatus(id);
  }

  @ApiOperation({ summary: 'Update user password' })
  @Put([':id/password', ':id/change-password'])
  updatePassword(
    @Param('id') id: string,
    @Body('password') password?: string,
    @Body('newPassword') newPassword?: string,
  ) {
    return this.usersService.updatePassword(id, newPassword || password || '');
  }

  @ApiOperation({ summary: 'Delete user' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }
}
