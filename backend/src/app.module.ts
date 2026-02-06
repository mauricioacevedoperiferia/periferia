import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PublicationsModule } from './publications/publications.module';
import { LikesModule } from './likes/likes.module';
import { SeederService } from './database/seeder.service';
import { User } from './users/entities/user.entity';
import { Publication } from './publications/entities/publication.entity';
import { Like } from './likes/entities/like.entity';
import { DataSource } from 'typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number.parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'periferia',
      password: process.env.DB_PASSWORD || 'periferia123',
      database: process.env.DB_DATABASE || 'periferia_social',
      entities: [User, Publication, Like],
      synchronize: true,
      logging: process.env.NODE_ENV !== 'production',
    }),
    TypeOrmModule.forFeature([User, Publication, Like]),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'periferia-jwt-secret-2024',
      signOptions: { expiresIn: '24h' },
    }),
    AuthModule,
    UsersModule,
    PublicationsModule,
    LikesModule,
  ],
  providers: [SeederService],
})
export class AppModule implements OnModuleInit {
  constructor(
    private readonly seederService: SeederService,
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    await this.seederService.seed();
    await this.createStoredProcedures();
  }

  private async createStoredProcedures() {
    // PL/SQL Procedure 1: Get publication stats (total likes and whether a user liked it)
    await this.dataSource.query(`
      CREATE OR REPLACE FUNCTION get_publication_stats(p_publication_id UUID, p_user_id UUID)
      RETURNS TABLE(total_likes BIGINT, user_has_liked BOOLEAN) AS $$
      BEGIN
        RETURN QUERY
        SELECT
          (SELECT COUNT(*)::BIGINT FROM likes WHERE likes."publicationId" = p_publication_id) AS total_likes,
          (SELECT EXISTS(SELECT 1 FROM likes WHERE likes."publicationId" = p_publication_id AND likes."userId" = p_user_id)) AS user_has_liked;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // PL/SQL Procedure 2: Toggle like (add or remove) and return updated count
    await this.dataSource.query(`
      CREATE OR REPLACE FUNCTION toggle_like(p_user_id UUID, p_publication_id UUID)
      RETURNS TABLE(action TEXT, total_likes BIGINT) AS $$
      DECLARE
        v_existing_id UUID;
      BEGIN
        SELECT id INTO v_existing_id FROM likes
        WHERE likes."userId" = p_user_id AND likes."publicationId" = p_publication_id;

        IF v_existing_id IS NOT NULL THEN
          DELETE FROM likes WHERE id = v_existing_id;
          action := 'removed';
        ELSE
          INSERT INTO likes (id, "userId", "publicationId", "createdAt")
          VALUES (gen_random_uuid(), p_user_id, p_publication_id, NOW());
          action := 'added';
        END IF;

        total_likes := (SELECT COUNT(*)::BIGINT FROM likes WHERE likes."publicationId" = p_publication_id);
        RETURN NEXT;
      END;
      $$ LANGUAGE plpgsql;
    `);

    console.log('PL/SQL stored procedures created successfully');
  }
}
