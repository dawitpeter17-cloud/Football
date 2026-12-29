import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { CreateProjectSchema } from "@tactiscope/shared";
import { AuthGuard } from "../auth/auth.guard.js";
import type { JwtPayload } from "../auth/auth.types.js";
import { ZodPipe } from "../zod.pipe.js";
import { ProjectsService } from "./projects.service.js";

@Controller("projects")
@UseGuards(AuthGuard)
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Get()
  list(@Req() req: { user: JwtPayload }) {
    return this.projects.list(req.user.organisationId);
  }

  @Post()
  create(@Req() req: { user: JwtPayload }, @Body(new ZodPipe(CreateProjectSchema)) body: unknown) {
    return this.projects.create(req.user.organisationId, CreateProjectSchema.parse(body));
  }

  @Get(":id")
  get(@Req() req: { user: JwtPayload }, @Param("id") id: string) {
    return this.projects.get(req.user.organisationId, id);
  }

  @Patch(":id")
  update(@Req() req: { user: JwtPayload }, @Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.projects.update(req.user.organisationId, id, body);
  }

  @Post(":id/duplicate")
  duplicate(@Req() req: { user: JwtPayload }, @Param("id") id: string) {
    return this.projects.duplicate(req.user.organisationId, id);
  }

  @Delete(":id")
  remove(@Req() req: { user: JwtPayload }, @Param("id") id: string) {
    return this.projects.remove(req.user.organisationId, id);
  }
}
