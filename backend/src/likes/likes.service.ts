import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Like } from './entities/like.entity';
import { Publication } from '../publications/entities/publication.entity';

@Injectable()
export class LikesService {
  private readonly logger = new Logger(LikesService.name);

  constructor(
    @InjectRepository(Like)
    private readonly likeRepository: Repository<Like>,
    @InjectRepository(Publication)
    private readonly publicationRepository: Repository<Publication>,
    private readonly dataSource: DataSource,
  ) {}

  async toggleLike(userId: string, publicationId: string): Promise<{ action: string; totalLikes: number }> {
    const publication = await this.publicationRepository.findOne({ where: { id: publicationId } });
    if (!publication) {
      throw new NotFoundException('Publication not found');
    }

    // Use PL/SQL stored procedure to toggle the like
    const result = await this.dataSource.query(
      `SELECT * FROM toggle_like($1, $2)`,
      [userId, publicationId],
    );

    const action = result[0]?.action || 'unknown';
    const totalLikes = Number(result[0]?.total_likes || 0);

    this.logger.log(`Like ${action} by user "${userId}" on publication "${publicationId}" (total: ${totalLikes})`);

    return { action, totalLikes };
  }
}
