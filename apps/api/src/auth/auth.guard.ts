import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import type { JwtPayload } from "./auth.types.js";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request & { user?: JwtPayload }>();
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException("Missing access token");
    try {
      req.user = this.jwt.verify<JwtPayload>(header.slice(7), {
        secret: process.env.JWT_ACCESS_SECRET || "change-me-access",
      });
      return true;
    } catch {
      throw new UnauthorizedException("Invalid access token");
    }
  }
}
