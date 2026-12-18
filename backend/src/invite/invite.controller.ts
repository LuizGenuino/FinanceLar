import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { InviteByCodeDto, InviteByEmailDto } from './dto/create-invite.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { Request } from 'express';
import { InviteService } from './invite.service.js';

@UseGuards(AuthGuard)
@Controller('invite')
export class InviteController {
    constructor(private readonly inviteService: InviteService) { }

    @Post('code')
    inviteByCode(@Body() inviteByCode: InviteByCodeDto, @Req() req: Request) {
        return this.inviteService.inviteByCode({ ...inviteByCode, guest: req.user! });
    }

    @Post('email')
    inviteByEmail(@Body() inviteByEmail: InviteByEmailDto, @Req() req: Request) {
        return this.inviteService.inviteByEmail({ ...inviteByEmail, inviter: req.user! });
    }

    @Post('accept/:id')
    accept(@Param('id') id: string, @Req() req: Request) {
        return this.inviteService.accept(+id, req.user!);
    }

    @Get()
    findAll() {
        return this.inviteService.findAll();
    }
}
