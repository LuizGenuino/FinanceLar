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
            console.log("a")
            console.log(token)
            const payload = await this.jwtService.verifyAsync<{
                userId: number;
                role: string;
            }>(token);

            console.log("b")

            const user = await this.prismaService.user.findUnique({
                where: { id: payload.userId },
            });
            console.log("c")

            if (!user) {
                throw new UnauthorizedException('User not found');
            }
            console.log("d")

            request.user = user;
            console.log("e")

            this.abilityService.createForUser(user)
            console.log("f")

            return true;

        } catch (error) {
            console.log(error)
            throw new UnauthorizedException('Invalid token', { cause: error });
        }

    }
}
