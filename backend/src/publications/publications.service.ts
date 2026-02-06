import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Publication } from './entities/publication.entity';
import { CreatePublicationDto } from './dto/create-publication.dto';

@Injectable()
export class PublicationsService {
  private readonly logger = new Logger(PublicationsService.name);

  constructor(
    @InjectRepository(Publication)
    private readonly publicationRepository: Repository<Publication>,
    private readonly dataSource: DataSource,
  ) {}

  async create(userId: string, dto: CreatePublicationDto): Promise<Publication> {
    const publication = this.publicationRepository.create({
      message: dto.message,
      userId,
    });
    const saved = await this.publicationRepository.save(publication);
    this.logger.log(`Publication created by user "${userId}": ${saved.id}`);
    return this.findOne(saved.id, userId);
  }

  async findAll(currentUserId: string): Promise<any[]> {
    const publications = await this.publicationRepository.find({
      relations: ['user'],
      order: { publicationDate: 'DESC' },
    });

    const result = await Promise.all(
      publications.map(async (pub) => {
        const stats = await this.dataSource.query(
          `SELECT * FROM get_publication_stats($1, $2)`,
          [pub.id, currentUserId],
        );
        const { password, ...userWithoutPassword } = pub.user;
        return {
          ...pub,
          user: userWithoutPassword,
          likesCount: Number(stats[0]?.total_likes || 0),
          userHasLiked: stats[0]?.user_has_liked || false,
        };
      }),
    );

    this.logger.log(`Fetched ${result.length} publications for user "${currentUserId}"`);
    return result;
  }

  async findOne(id: string, currentUserId: string): Promise<any> {
    const pub = await this.publicationRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!pub) return null;

    const stats = await this.dataSource.query(
      `SELECT * FROM get_publication_stats($1, $2)`,
      [pub.id, currentUserId],
    );
    const { password, ...userWithoutPassword } = pub.user;
    return {
      ...pub,
      user: userWithoutPassword,
      likesCount: Number(stats[0]?.total_likes || 0),
      userHasLiked: stats[0]?.user_has_liked || false,
    };
  }
}
