/*
  Warnings:

  - A unique constraint covering the columns `[familyId]` on the table `Budget` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `createdBy` to the `fixedExpense` table without a default value. This is not possible if the table is not empty.
  - Added the required column `createdBy` to the `fixedIncome` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "fixedExpense" ADD COLUMN     "createdBy" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "fixedIncome" ADD COLUMN     "createdBy" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Budget_familyId_key" ON "Budget"("familyId");

-- AddForeignKey
ALTER TABLE "fixedExpense" ADD CONSTRAINT "fixedExpense_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fixedIncome" ADD CONSTRAINT "fixedIncome_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
