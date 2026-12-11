export type Role =
    "SUDO" |
    "ADMIN" |
    "MEMBER" |
    "INVITED" |
    "USER";

export type authResponse = {
    access_token: string,
    user: authUserResponse
}

export type authUserResponse = {
    id: number | null,
    email: string,
    name: string,
    active: boolean,
    role: Role | null,
    familyId: number | null
}
