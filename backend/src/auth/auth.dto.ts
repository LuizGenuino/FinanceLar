import { IsEmail, IsNotEmpty, IsString, MaxLength } from "class-validator"

export class SignInDto {
    @IsNotEmpty()
    @IsEmail()
    email: string

    @IsNotEmpty()
    @IsString()
    @MaxLength(20)
    password: string
}


export class SignUpDto {
    @IsNotEmpty()
    @IsEmail()
    email: string

    @IsNotEmpty()
    @IsString()
    @MaxLength(20)
    password: string

    @IsNotEmpty()
    @IsString()
    @MaxLength(60)
    name: string
}