import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

describe('AuthService', () => {
  let service: AuthService;
  let mockUserRepository: any;
  let mockJwtService: any;

  beforeEach(async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);

    mockUserRepository = {
      findOne: jest.fn(),
    };

    mockJwtService = {
      sign: jest.fn().mockReturnValue('test-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepository },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    mockUserRepository.findOne.mockResolvedValue({
      id: 'test-uuid',
      username: 'johndoe',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
    });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should return access_token and user on valid credentials', async () => {
      const result = await service.login({ username: 'johndoe', password: 'password123' });
      expect(result).toHaveProperty('access_token', 'test-jwt-token');
      expect(result).toHaveProperty('user');
      expect(result.user).not.toHaveProperty('password');
      expect(result.user).toHaveProperty('username', 'johndoe');
    });

    it('should throw UnauthorizedException for invalid username', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      await expect(service.login({ username: 'nonexistent', password: 'pass' }))
        .rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      await expect(service.login({ username: 'johndoe', password: 'wrongpassword' }))
        .rejects.toThrow(UnauthorizedException);
    });
  });

  describe('validateUser', () => {
    it('should return user when found', async () => {
      const user = await service.validateUser('test-uuid');
      expect(user).toBeDefined();
      expect(user.username).toBe('johndoe');
    });

    it('should throw UnauthorizedException when user not found', async () => {
      mockUserRepository.findOne.mockResolvedValue(null);
      await expect(service.validateUser('bad-uuid'))
        .rejects.toThrow(UnauthorizedException);
    });
  });
});
