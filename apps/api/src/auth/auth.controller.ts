import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { LoginSchema, RegisterSchema } from "@tactiscope/shared";
import { ZodPipe } from "../zod.pipe.js";
import { AuthGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";
import type { JwtPayload } from "./auth.types.js";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  register(@Body(new ZodPipe(RegisterSchema)) body: unknown) {
    return this.auth.register(RegisterSchema.parse(body));
  }

  @Post("login")
  login(@Body(new ZodPipe(LoginSchema)) body: unknown) {
    return this.auth.login(LoginSchema.parse(body));
  }

  @Post("refresh")
  refresh(@Body() body: { refreshToken?: string }) {
    return this.auth.refresh(body.refreshToken || "");
  }

  @Get("me")
  @UseGuards(AuthGuard)
  me(@Req() req: { user: JwtPayload }) {
    return this.auth.me(req.user.sub);
  }
}
