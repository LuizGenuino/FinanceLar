import { IsNotEmpty, IsNumber, IsString, MaxLength, Min } from "class-validator"

export class CreateFixedIncomeDto {
        @IsNotEmpty()
        @IsString()
        @MaxLength(80)
        description: string
    
        @IsNotEmpty()
        @IsNumber({ maxDecimalPlaces: 2 })
        @Min(0)
        amount: number
}
