import { Role } from "../../generated/prisma/browser.js"
import { IsBoolean, IsEmail, IsNotEmpty, IsNumber, IsString, Matches, Max, MaxLength, Min } from "class-validator"

export class CreateUserDto {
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
