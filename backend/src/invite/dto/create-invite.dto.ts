import { IsArray, IsEmail, IsEnum, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { StatusInviteType } from "../../generated/prisma/enums.js";
import { Transform } from 'class-transformer';
export class InviteByCodeDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(12)
    @MinLength(6)
    inviteCode: string
}


export class InviteByEmailDto {
    @IsNotEmpty()
    @IsEmail()
    email: string
}

export class FilterInviteDto {
  @IsOptional()
  @IsArray()
  @IsEnum(StatusInviteType, {
    each: true,
    message: `Status inválido. Valores permitidos: ${Object.values(StatusInviteType).join(', ')}`,
  })
   @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((item) => item.trim());
    }
    return value;
  })
  status?: StatusInviteType[];
}