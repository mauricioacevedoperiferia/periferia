import { Controller, Post, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LikesService } from './likes.service';
import { LikesGateway } from './likes.gateway';

@ApiTags('likes')
@Controller('likes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LikesController {
  constructor(
    private readonly likesService: LikesService,
    private readonly likesGateway: LikesGateway,
  ) {}

  @Post(':publicationId')
  @ApiOperation({ summary: 'Toggle like on a publication', description: 'Adds or removes a like on the specified publication' })
  @ApiResponse({ status: 200, description: 'Like toggled successfully' })
  @ApiResponse({ status: 404, description: 'Publication not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async toggleLike(@Request() req, @Param('publicationId') publicationId: string) {
    const result = await this.likesService.toggleLike(req.user.id, publicationId);

    // Emit real-time update via WebSocket
    this.likesGateway.emitLikeUpdate(publicationId, result.totalLikes, result.action, req.user.id);

    return result;
  }
}
