export type Role =
    "SUDO" |
    "ADMIN" |
    "MEMBER" |
    "INVITED" |
    "USER";

export type TransactionType = 'EXPENSE' |  'INCOME'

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
    fixedExpenses: FamilyFixedExpenseResponse[];
    fixedIncomes: FamilyFixedIncomeResponse[];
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

export type FamilyFixedExpenseResponse = {
    id: number;
    description: string;
    amount: number;
    familyId: number;
    createdBy: number;
};

export type FamilyFixedIncomeResponse = {
    id: number;
    description: string;
    amount: number;
    familyId: number;
    createdBy: number;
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