export type Role =
    "SUDO" |
    "ADMIN" |
    "MEMBER" |
    "INVITED" |
    "USER";

export type TransactionType = 'EXPENSE' | 'INCOME'

export type StatusInviteType = 'PENDING' | 'ACCEPTED' | 'REFUSED' | 'CANCELLED'

export type AuthResponse = {
    access_token: string,
    user: AuthUserResponse
}

export type AuthUserResponse = {
    id: number | null,
    email: string,
    name: string,
    active: boolean,
    role: Role | null,
    familyId: number | null
}

export type FamilyResponse = {
    id: number | null;
    name: string;
    active: boolean;
    inviteCode: string;
    users: FamilyUserResponse[];
    budget: FamilyBudgetResponse | null;
    fixedExpenses: FamilyFixedOperationResponse[];
    fixedIncomes: FamilyFixedOperationResponse[];
    transactions: FamilyTransactionResponse[];
};

export type FamilyUserResponse = {
    id: number;
    email: string;
    name: string;
    active: boolean;
    role: Role | null,
    familyId: number;
};

export type FamilyBudgetResponse = {
    id: number | null;
    variableLimit: number | null;
    fixedLimit: number | null;
    familyId: number | null;
};

export type FamilyFixedOperationResponse = {
    id: number | null;
    description: string;
    amount: number | null;
    familyId: number | null;
    createdBy: number | null;
};

export type FamilyTransactionResponse = {
    id: number | null;
    description: string;
    amount: number;
    type: TransactionType
    date: string;
    userId: number | null
    familyId: number | null;
};

export type RegisterTransactionForm = {
    description: string,
    amount: number,
    type: string
}

export type InviteResponse = {
    id: number 
    status: StatusInviteType 
    active: boolean
    guestUser: {
        name: string
        email: string
    }
     inviterUser: {
        name: string
        email: string
    } | null
    family: {
        name: string,
        inviteCode: string
    }
    created_at: string
    updated_at: string
}