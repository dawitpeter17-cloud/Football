import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from "@nestjs/common";
import { CreateTagSchema } from "@tactiscope/shared";
import { AuthGuard } from "../auth/auth.guard.js";
import type { JwtPayload } from "../auth/auth.types.js";
import { ZodPipe } from "../zod.pipe.js";
import { TagsService } from "./tags.service.js";

@Controller("projects/:projectId/tags")
@UseGuards(AuthGuard)
export class TagsController {
  constructor(private readonly tags: TagsService) {}

  @Get()
  list(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Query("team") team?: string,
    @Query("type") type?: string,
    @Query("q") q?: string,
  ) {
    return this.tags.list(req.user.organisationId, projectId, { team, type, q });
  }

  @Post()
  create(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Body(new ZodPipe(CreateTagSchema)) body: unknown,
  ) {
    return this.tags.create(req.user.organisationId, projectId, CreateTagSchema.parse(body));
  }

  @Patch(":tagId")
  update(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Param("tagId") tagId: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.tags.update(req.user.organisationId, projectId, tagId, body);
  }

  @Delete(":tagId")
  remove(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Param("tagId") tagId: string,
  ) {
    return this.tags.remove(req.user.organisationId, projectId, tagId);
  }
}
