import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CaslAbilityService } from '../casl/casl-ability/casl-ability.service.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {

    constructor(private readonly jwtService: JwtService, 
        private readonly prismaService: PrismaService,
        private readonly abilityService: CaslAbilityService
    ) { }

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {


        const request = context.switchToHttp().getRequest();
        const token = request.headers['authorization']?.split(" ")[1];

        if (!token) {
            throw new UnauthorizedException('No token provided');
        }

        try {
           
            const payload = await this.jwtService.verifyAsync<{
                userId: number;
                role: string;
            }>(token);


            const user = await this.prismaService.user.findUnique({
                where: { id: payload.userId },
            });

            if (!user) {
                throw new UnauthorizedException('User not found');
            }

            request.user = user;

            this.abilityService.createForUser(user)

            return true;

        } catch (error) {
            throw new UnauthorizedException('Invalid token', { cause: error });
        }

    }
}
