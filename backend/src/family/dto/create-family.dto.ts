import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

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
