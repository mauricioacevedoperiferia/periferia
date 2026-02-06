import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Like } from '../../likes/entities/like.entity';

@Entity('publications')
export class Publication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('text')
  message: string;

  @CreateDateColumn()
  publicationDate: Date;

  @ManyToOne(() => User, (user) => user.publications, { eager: true })
  user: User;

  @Column()
  userId: string;

  @OneToMany(() => Like, (like) => like.publication)
  likes: Like[];

  likesCount?: number;
  userHasLiked?: boolean;
}
