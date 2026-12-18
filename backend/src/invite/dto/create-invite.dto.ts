import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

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