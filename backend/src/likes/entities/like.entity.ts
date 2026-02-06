import { Entity, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, Column, Unique } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Publication } from '../../publications/entities/publication.entity';

@Entity('likes')
@Unique(['userId', 'publicationId'])
export class Like {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.likes)
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Publication, (publication) => publication.likes)
  publication: Publication;

  @Column()
  publicationId: string;

  @CreateDateColumn()
  createdAt: Date;
}
