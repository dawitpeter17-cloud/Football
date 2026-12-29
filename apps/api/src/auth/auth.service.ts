import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import type { LoginInput, RegisterInput } from "@tactiscope/shared";
import { PrismaService } from "../prisma.service.js";
import type { JwtPayload } from "./auth.types.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterInput) {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw new ConflictException("Email already registered");
    const passwordHash = await bcrypt.hash(input.password, 10);
    const org = await this.prisma.organisation.create({
      data: {
        name: input.organisationName,
        members: {
          create: {
            role: "admin",
            user: { create: { email: input.email, passwordHash, name: input.name } },
          },
        },
      },
      include: { members: { include: { user: true } } },
    });
    const membership = org.members[0]!;
    return this.issueTokens(membership.user.id, membership.user.email, org.id, membership.role);
  }

  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
      include: { memberships: { include: { organisation: true } } },
    });
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid credentials");
    }
    const membership = user.memberships[0];
    if (!membership) throw new UnauthorizedException("No organisation membership");
    return this.issueTokens(user.id, user.email, membership.organisationId, membership.role);
  }

  async refresh(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findFirst({
      where: { tokenHash, expiresAt: { gt: new Date() } },
      include: { user: { include: { memberships: true } } },
    });
    if (!stored) throw new UnauthorizedException("Invalid refresh token");
    const membership = stored.user.memberships[0];
    if (!membership) throw new UnauthorizedException("No organisation membership");
    await this.prisma.refreshToken.delete({ where: { id: stored.id } });
    return this.issueTokens(stored.user.id, stored.user.email, membership.organisationId, membership.role);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { memberships: { include: { organisation: true } } },
    });
    if (!user) throw new UnauthorizedException();
    const membership = user.memberships[0]!;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: membership.role,
      plan: membership.organisation.plan,
      organisationId: membership.organisationId,
      organisationName: membership.organisation.name,
    };
  }

  private async issueTokens(userId: string, email: string, organisationId: string, role: string) {
    const payload: JwtPayload = { sub: userId, email, organisationId, role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET || "change-me-access",
      expiresIn: process.env.JWT_ACCESS_TTL || "15m",
    });
    const refreshToken = randomBytes(48).toString("hex");
    const days = 7;
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
      },
    });
    return { accessToken, refreshToken, user: await this.me(userId) };
  }
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
