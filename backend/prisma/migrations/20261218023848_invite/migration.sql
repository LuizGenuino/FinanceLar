-- CreateEnum
CREATE TYPE "StatusInviteType" AS ENUM ('PENDING', 'ACCEPTED', 'REFUSED', 'CANCELLED');

-- CreateTable
CREATE TABLE "Invite" (
    "id" SERIAL NOT NULL,
    "Inviter" INTEGER,
    "guest" INTEGER NOT NULL,
    "familyId" INTEGER NOT NULL,
    "status" "StatusInviteType" NOT NULL,
    "active" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Invite_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_Inviter_fkey" FOREIGN KEY ("Inviter") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_guest_fkey" FOREIGN KEY ("guest") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
