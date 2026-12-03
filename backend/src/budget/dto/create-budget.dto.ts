import { IsInt, IsNotEmpty, IsNumber, Min } from "class-validator"

export class CreateBudgetDto {

    @IsNotEmpty()
    @IsNumber({maxDecimalPlaces: 2})
    @Min(0)
    monthlyIncome: number

    @IsNotEmpty()
    @IsNumber({maxDecimalPlaces: 2})
    @Min(0)
    variableLimit: number

    @IsNotEmpty()
    @IsNumber({maxDecimalPlaces: 2})
    @Min(0)
    fixedLimit: number
}
