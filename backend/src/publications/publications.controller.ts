import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PublicationsService } from './publications.service';
import { CreatePublicationDto } from './dto/create-publication.dto';

@ApiTags('publications')
@Controller('publications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PublicationsController {
  constructor(private readonly publicationsService: PublicationsService) {}

  @Get()
  @ApiOperation({ summary: 'List all publications', description: 'Returns all publications from all users with like counts' })
  @ApiResponse({ status: 200, description: 'Publications listed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@Request() req) {
    return this.publicationsService.findAll(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a publication', description: 'Creates a new publication for the authenticated user' })
  @ApiResponse({ status: 201, description: 'Publication created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Request() req, @Body() dto: CreatePublicationDto) {
    return this.publicationsService.create(req.user.id, dto);
  }
}
