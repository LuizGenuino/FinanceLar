import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto.js';
import { IsNumberString } from 'class-validator';

export class UpdateUserDto extends PartialType(CreateUserDto) {}

export class FindOneParams {
  @IsNumberString()
  id: string;
}