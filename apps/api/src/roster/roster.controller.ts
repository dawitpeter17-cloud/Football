import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.js";
import type { JwtPayload } from "../auth/auth.types.js";
import { PrismaService } from "../prisma.service.js";
import { ProjectsService } from "../projects/projects.service.js";

@Controller("projects/:projectId")
@UseGuards(AuthGuard)
export class RosterController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projects: ProjectsService,
  ) {}

  @Get("players")
  async players(@Req() req: { user: JwtPayload }, @Param("projectId") projectId: string) {
    await this.projects.get(req.user.organisationId, projectId);
    return this.prisma.player.findMany({ where: { projectId }, include: { team: true } });
  }

  @Post("players")
  async addPlayer(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Body() body: { name: string; number: number; position?: string; side?: "team1" | "team2" },
  ) {
    const project = await this.projects.get(req.user.organisationId, projectId);
    const team = project.teams.find((item) => item.side === (body.side || "team1"));
    return this.prisma.player.create({
      data: {
        projectId,
        teamId: team?.id,
        name: body.name,
        number: body.number,
        position: body.position || "",
      },
    });
  }

  @Patch("players/:playerId")
  async updatePlayer(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Param("playerId") playerId: string,
    @Body() body: { name?: string; number?: number; position?: string },
  ) {
    await this.projects.get(req.user.organisationId, projectId);
    return this.prisma.player.update({
      where: { id: playerId },
      data: {
        name: body.name,
        number: body.number,
        position: body.position,
      },
    });
  }

  @Delete("players/:playerId")
  async removePlayer(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Param("playerId") playerId: string,
  ) {
    await this.projects.get(req.user.organisationId, projectId);
    await this.prisma.player.deleteMany({ where: { id: playerId, projectId } });
    return { ok: true };
  }

  @Get("code-buttons")
  async codes(@Req() req: { user: JwtPayload }, @Param("projectId") projectId: string) {
    await this.projects.get(req.user.organisationId, projectId);
    return this.prisma.codeButton.findMany({ where: { projectId }, orderBy: { sortOrder: "asc" } });
  }
}
