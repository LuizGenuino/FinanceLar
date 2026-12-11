import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { SignInDto, SignUpDto } from './auth.dto.js';
import * as brypt from 'bcrypt';

@Injectable()
export class AuthService {

    constructor(private readonly jwtService: JwtService, private readonly prismaService: PrismaService) { }

    async signIn(signInDto: SignInDto) {
        const user = await this.prismaService.user.findUnique({
            where: {
                email: signInDto.email
            },
        });

        if (!user) {
            throw new NotFoundException('Invalid credentials');
        }

        const isPasswordValid = await brypt.compare(signInDto.password, user.password);
        if (!isPasswordValid) {
            throw new NotFoundException('Invalid credentials');
        }

        const accessToken = this.jwtService.sign({ userId: user.id, role: user.role });

        const { password, ...data } = user;

        return { access_token: accessToken, user: data };
    }

    async signUp(signUpDto: SignUpDto) {
        const existingUser = await this.prismaService.user.findUnique({
            where: {
                email: signUpDto.email
            }
        });


        if (existingUser) {
            throw new ConflictException('User already exists');
        }


        const hashedPassword = await brypt.hash(signUpDto.password, 10);

        const newUser = await this.prismaService.user.create({
            data: {
                email: signUpDto.email,
                password: hashedPassword,
                name: signUpDto.name
            },
            omit: {
                password: true
            }
        });

        return newUser;
    }
}
