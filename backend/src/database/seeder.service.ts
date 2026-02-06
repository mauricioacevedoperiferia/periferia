import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { Publication } from '../publications/entities/publication.entity';
import { Like } from '../likes/entities/like.entity';

const SEED_USERS = [
  {
    username: 'johndoe',
    password: 'password123',
    firstName: 'John',
    lastName: 'Doe',
    alias: 'jdoe',
    birthDate: '1990-05-15',
    publication: 'Hello everyone! Excited to be part of this social network.',
  },
  {
    username: 'janedoe',
    password: 'password123',
    firstName: 'Jane',
    lastName: 'Doe',
    alias: 'jane',
    birthDate: '1992-08-22',
    publication: 'Just joined! Looking forward to connecting with you all.',
  },
  {
    username: 'carlosm',
    password: 'password123',
    firstName: 'Carlos',
    lastName: 'Martinez',
    alias: 'charlie',
    birthDate: '1988-03-10',
    publication: 'Greetings from Colombia! Happy to be here.',
  },
  {
    username: 'mariag',
    password: 'password123',
    firstName: 'Maria',
    lastName: 'Garcia',
    alias: 'mari',
    birthDate: '1995-11-30',
    publication: 'First post! This platform looks amazing.',
  },
  {
    username: 'devuser',
    password: 'password123',
    firstName: 'Dev',
    lastName: 'User',
    alias: 'dev',
    birthDate: '1993-07-04',
    publication: 'Testing the social network. Everything works great!',
  },
];

@Injectable()
export class SeederService {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Publication)
    private readonly publicationRepository: Repository<Publication>,
    @InjectRepository(Like)
    private readonly likeRepository: Repository<Like>,
  ) {}

  async seed() {
    const existingUsers = await this.userRepository.count();
    if (existingUsers > 0) {
      this.logger.log('Database already seeded, skipping...');
      return;
    }

    this.logger.log('Seeding database with test users and publications...');

    for (const seedUser of SEED_USERS) {
      const hashedPassword = await bcrypt.hash(seedUser.password, 10);

      const user = this.userRepository.create({
        username: seedUser.username,
        password: hashedPassword,
        firstName: seedUser.firstName,
        lastName: seedUser.lastName,
        alias: seedUser.alias,
        birthDate: new Date(seedUser.birthDate),
      });

      const savedUser = await this.userRepository.save(user);

      const publication = this.publicationRepository.create({
        message: seedUser.publication,
        userId: savedUser.id,
      });

      await this.publicationRepository.save(publication);

      this.logger.log(`Seeded user: ${seedUser.username} with 1 publication`);
    }

    this.logger.log(`Seeding complete: ${SEED_USERS.length} users created with publications`);
  }
}
