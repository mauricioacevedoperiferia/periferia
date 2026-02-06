import { Test, TestingModule } from '@nestjs/testing';
import { PublicationsService } from './publications.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Publication } from './entities/publication.entity';
import { DataSource } from 'typeorm';

describe('PublicationsService', () => {
  let service: PublicationsService;
  let mockPublicationRepository: any;
  let mockDataSource: any;

  const mockUser = {
    id: 'user-uuid',
    username: 'johndoe',
    password: 'hash',
    firstName: 'John',
    lastName: 'Doe',
  };

  const mockPublication = {
    id: 'pub-uuid',
    message: 'Test publication',
    publicationDate: new Date(),
    userId: 'user-uuid',
    user: mockUser,
  };

  beforeEach(async () => {
    mockPublicationRepository = {
      create: jest.fn().mockReturnValue(mockPublication),
      save: jest.fn().mockResolvedValue(mockPublication),
      find: jest.fn().mockResolvedValue([mockPublication]),
      findOne: jest.fn().mockResolvedValue(mockPublication),
    };

    mockDataSource = {
      query: jest.fn().mockResolvedValue([{ total_likes: 5, user_has_liked: false }]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicationsService,
        { provide: getRepositoryToken(Publication), useValue: mockPublicationRepository },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<PublicationsService>(PublicationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a publication and return it with stats', async () => {
      const result = await service.create('user-uuid', { message: 'Test publication' });
      expect(mockPublicationRepository.create).toHaveBeenCalled();
      expect(mockPublicationRepository.save).toHaveBeenCalled();
      expect(result).toHaveProperty('likesCount');
    });
  });

  describe('findAll', () => {
    it('should return publications with like stats', async () => {
      const result = await service.findAll('user-uuid');
      expect(Array.isArray(result)).toBe(true);
      expect(result[0]).toHaveProperty('likesCount', 5);
      expect(result[0]).toHaveProperty('userHasLiked', false);
      expect(result[0].user).not.toHaveProperty('password');
    });
  });
});
