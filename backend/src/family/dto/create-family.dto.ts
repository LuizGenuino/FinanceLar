import { Expose, Transform, Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from "class-validator"

export class CreateFamilyDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(40)
    name: string

    @IsNotEmpty()
    @IsString()
    @MaxLength(12)
    @MinLength(6)
    inviteCode: string
}

export class FilterFamilyDto {
    @IsOptional()
    @IsDate()
    @Transform(({ value }) => (value ? new Date(`${value}T00:00:00.000Z`) : undefined))
    start?: Date;

    @IsOptional()
    @IsDate()
    @Transform(({ value }) => (value ? new Date(`${value}T23:59:59.999Z`) : undefined))
    end?: Date;
}
