import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;
  let mockUserRepository: any;

  const mockUser = {
    id: 'test-uuid',
    username: 'johndoe',
    password: 'hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    alias: 'jdoe',
    birthDate: new Date('1990-05-15'),
    createdAt: new Date(),
  };

  beforeEach(async () => {
    mockUserRepository = {
      findOne: jest.fn().mockResolvedValue(mockUser),
      find: jest.fn().mockResolvedValue([mockUser]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: mockUserRepository },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findById', () => {
    it('should return user without password', async () => {
      const result = await service.findById('test-uuid');
      expect(result).not.toHaveProperty('password');
      expect(result).toHaveProperty('username', 'johndoe');
      expect(result).toHaveProperty('firstName', 'John');
    });

    it('should throw NotFoundException when user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      await expect(service.findById('bad-uuid'))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return array of users without passwords', async () => {
      const result = await service.findAll();
      expect(Array.isArray(result)).toBe(true);
      expect(result[0]).not.toHaveProperty('password');
    });
  });
});
