import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { isConstructor } from '@nestjs/common/internal';
import { JwtService } from '@nestjs/jwt';
import { Observable } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthGuard implements CanActivate {

    constructor(private readonly jwtService: JwtService, private readonly prismaService: PrismaService) { }

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {


        const request = context.switchToHttp().getRequest();
        const token = request.headers['authorization']?.split(' ')[1];

        if (!token) {
            throw new UnauthorizedException('No token provided');
        }

        try {

            const payload = await this.jwtService.verify<{
                userId: number;
                role: string;
            }>(token, { algorithms: ['HS256'] });

            const user = await this.prismaService.user.findUnique({
                where: { id: payload.userId },
            });

            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            request.user = user;

            return true;

        } catch (error) {
            throw new UnauthorizedException('Invalid token', { cause: error });
        }

    }
}
