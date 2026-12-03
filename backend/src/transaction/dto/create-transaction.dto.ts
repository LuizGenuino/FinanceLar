import { IsIn, IsNotEmpty, IsNumber, IsString, MaxLength, Min } from "class-validator"
import { TransactionType } from "../../generated/prisma/enums.js"

export class CreateTransactionDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(80)
    description: string

    @IsNotEmpty()
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    amount: number

    @IsNotEmpty()
    @IsString()
    @IsIn(Object.values(TransactionType), {
        message: 'O tipo deve ser INCOME ou EXPENSE.',
    })
    type: TransactionType

}
