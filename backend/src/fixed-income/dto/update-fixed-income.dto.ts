import { PartialType } from '@nestjs/swagger';
import { CreateFixedIncomeDto } from './create-fixed-income.dto.js';

export class UpdateFixedIncomeDto extends PartialType(CreateFixedIncomeDto) {}
