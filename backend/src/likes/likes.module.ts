import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';
import { LikesGateway } from './likes.gateway';
import { Like } from './entities/like.entity';
import { Publication } from '../publications/entities/publication.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Like, Publication])],
  controllers: [LikesController],
  providers: [LikesService, LikesGateway],
  exports: [LikesService],
})
export class LikesModule {}
