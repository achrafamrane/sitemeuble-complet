import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ContactsService } from './contacts.service';

@ApiTags('Contacts')
@Controller('api/contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @ApiOperation({ summary: 'Get all contacts paged' })
  @Get()
  getAllContacts(
    @Query('page') page = '0',
    @Query('size') size = '10',
    @Query('search') search?: string,
    @Query('status') status?: string,
  ) {
    return this.contactsService.getAllContacts(
      parseInt(page, 10),
      parseInt(size, 10),
      search,
      status,
    );
  }

  @ApiOperation({ summary: 'Get all contacts list' })
  @Get('all')
  getAll() {
    return this.contactsService.getAll();
  }

  @ApiOperation({ summary: 'Get contacts statistics' })
  @Get('statistics')
  getStatistics() {
    return this.contactsService.getStatistics();
  }

  @ApiOperation({ summary: 'Get contacts by status' })
  @Get('status/:status')
  getByStatus(@Param('status') status: string) {
    return this.contactsService.getByStatus(status);
  }

  @ApiOperation({ summary: 'Get contacts by email' })
  @Get('email/:email')
  getByEmail(@Param('email') email: string) {
    return this.contactsService.getByEmail(email);
  }

  @ApiOperation({ summary: 'Get contact by ID' })
  @Get(':id')
  getById(@Param('id') id: string) {
    return this.contactsService.getById(id);
  }

  @ApiOperation({ summary: 'Create new contact message' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() data: any) {
    return this.contactsService.create(data);
  }

  @ApiOperation({ summary: 'Update contact status' })
  @Put(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Query('status') status?: string,
    @Body('status') bodyStatus?: string,
  ) {
    const finalStatus = status || bodyStatus || '';
    return this.contactsService.updateStatus(id, finalStatus);
  }

  @ApiOperation({ summary: 'Mark contact as read' })
  @Put(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.contactsService.markAsRead(id);
  }

  @ApiOperation({ summary: 'Mark contact as replied' })
  @Put(':id/replied')
  markAsReplied(@Param('id') id: string) {
    return this.contactsService.markAsReplied(id);
  }

  @ApiOperation({ summary: 'Archive contact' })
  @Put(':id/archive')
  archive(@Param('id') id: string) {
    return this.contactsService.archive(id);
  }

  @ApiOperation({ summary: 'Update contact' })
  @Put(':id')
  update(@Param('id') id: string, @Body() data: any) {
    return this.contactsService.update(id, data);
  }

  @ApiOperation({ summary: 'Delete contact' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string) {
    return this.contactsService.delete(id);
  }
}
