import { Controller, Get, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.js";
import type { JwtPayload } from "../auth/auth.types.js";
import { PrismaService } from "../prisma.service.js";

@Controller()
@UseGuards(AuthGuard)
export class OrgsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("organisations/current")
  current(@Req() req: { user: JwtPayload }) {
    return this.prisma.organisation.findUnique({
      where: { id: req.user.organisationId },
      include: { members: { include: { user: { select: { id: true, email: true, name: true } } } } },
    });
  }

  @Get("users/me")
  me(@Req() req: { user: JwtPayload }) {
    return this.prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { id: true, email: true, name: true },
    });
  }

}
