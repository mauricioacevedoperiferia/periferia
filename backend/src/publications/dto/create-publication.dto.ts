import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePublicationDto {
  @ApiProperty({ example: 'Hello World! This is my first publication.', description: 'Publication message' })
  @IsString()
  @IsNotEmpty()
  message: string;
}
