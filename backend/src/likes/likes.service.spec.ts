import { Test, TestingModule } from '@nestjs/testing';
import { LikesService } from './likes.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Like } from './entities/like.entity';
import { Publication } from '../publications/entities/publication.entity';
import { DataSource } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

describe('LikesService', () => {
  let service: LikesService;
  let mockLikeRepository: any;
  let mockPublicationRepository: any;
  let mockDataSource: any;

  beforeEach(async () => {
    mockLikeRepository = {};
    mockPublicationRepository = {
      findOne: jest.fn().mockResolvedValue({ id: 'pub-uuid', message: 'test' }),
    };
    mockDataSource = {
      query: jest.fn().mockResolvedValue([{ action: 'added', total_likes: 1 }]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LikesService,
        { provide: getRepositoryToken(Like), useValue: mockLikeRepository },
        { provide: getRepositoryToken(Publication), useValue: mockPublicationRepository },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<LikesService>(LikesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('toggleLike', () => {
    it('should add a like using stored procedure', async () => {
      const result = await service.toggleLike('user-uuid', 'pub-uuid');
      expect(result).toEqual({ action: 'added', totalLikes: 1 });
      expect(mockDataSource.query).toHaveBeenCalledWith(
        expect.stringContaining('toggle_like'),
        ['user-uuid', 'pub-uuid'],
      );
    });

    it('should remove a like using stored procedure', async () => {
      mockDataSource.query.mockResolvedValue([{ action: 'removed', total_likes: 0 }]);
      const result = await service.toggleLike('user-uuid', 'pub-uuid');
      expect(result).toEqual({ action: 'removed', totalLikes: 0 });
    });

    it('should throw NotFoundException when publication not found', async () => {
      mockPublicationRepository.findOne.mockResolvedValue(null);
      await expect(service.toggleLike('user-uuid', 'bad-pub'))
        .rejects.toThrow(NotFoundException);
    });
  });
});
