import { Injectable, Scope } from '@nestjs/common';
import { createPrismaAbility, PrismaQuery, Subjects } from '@casl/prisma';
import { Budget, Family, fixedExpense, fixedIncome, Invite, Transaction, User } from '../../generated/prisma/client.js';
import { Ability, AbilityBuilder } from '@casl/ability';

export type Permissions = 'manage' | 'create' | 'read' | 'update' | 'delete';


export type PermissionResource = |
    Subjects<{
        User: User;
        Family: Family;
        Budget: Budget;
        fixedExpense: fixedExpense;
        fixedIncome: fixedIncome;
        Transaction: Transaction
        Invite: Invite
    }> | 'all';

export type AppAbility = Ability<
    [Permissions, PermissionResource],
    PrismaQuery
>

export type DefinePermissions = (
    user: User,
    builder: AbilityBuilder<AppAbility>
) => void;

const rolePermissionsMap: Record<string, DefinePermissions> = {
    SUDO: (user, { can }) => {
        can('manage', 'all');
    },
    ADMIN: (user, { can }) => {
        can('manage', 'User', { id: user.id })

        can('manage', 'Family', { id: user.familyId })

        can('manage', 'Budget', { familyId: user.familyId })

        can('manage', 'Transaction', { familyId: user.familyId, userId: user.id })

        can('manage', 'fixedExpense', { familyId: user.familyId })

        can('manage', 'fixedIncome', { familyId: user.familyId })

        can('manage', 'Invite', { familyId: user.familyId })
    },
    MEMBER: (user, { can }) => {
        can('manage', 'User', { id: user.id })

        can('read', 'Family', { id: user.familyId })

        can('read', 'Budget', { familyId: user.familyId })

        can('manage', 'Transaction', { familyId: user.familyId, userId: user.id })

        can('manage', 'fixedExpense', { familyId: user.familyId, createdBy: user.id })

        can('manage', 'fixedIncome', { familyId: user.familyId, createdBy: user.id })

        can('read', 'Invite', { guest: user.id })
    },
    INVITED: (user, { can }) => {
        can('manage', 'User', { id: user.id })
        can('create', 'Family')
        can('create', 'Invite')
        can('read', 'Invite', { guest: user.id })


    },
    USER: (user, { can }) => {
        can('manage', 'User', { id: user.id })
        can('create', 'Family')
        can('create', 'Invite')
        can('read', 'Invite', { guest: user.id })
    }
};

@Injectable({ scope: Scope.REQUEST })
export class CaslAbilityService {

    ability: AppAbility;

    createForUser(user: User) {
        const builder = new AbilityBuilder<AppAbility>(createPrismaAbility)

        rolePermissionsMap[user.role](user, builder)

        this.ability = builder.build()

        return this.ability
    }
}
