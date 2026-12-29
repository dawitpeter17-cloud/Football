import { Body, Controller, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { FOOTBALL_TEMPLATE } from "@tactiscope/shared";
import { AuthGuard } from "../auth/auth.guard.js";
import type { JwtPayload } from "../auth/auth.types.js";
import { PrismaService } from "../prisma.service.js";
import { ProjectsService } from "../projects/projects.service.js";

@Controller()
@UseGuards(AuthGuard)
export class TemplatesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projects: ProjectsService,
  ) {}

  @Get("templates")
  list(@Req() req: { user: JwtPayload }) {
    return this.prisma.template.findMany({
      where: { organisationId: req.user.organisationId },
      include: { codeButtons: { orderBy: { sortOrder: "asc" } } },
    });
  }

  @Post("templates")
  create(@Req() req: { user: JwtPayload }, @Body() body: { name?: string }) {
    return this.prisma.template.create({
      data: {
        organisationId: req.user.organisationId,
        name: body.name || "Football template",
        codeButtons: {
          create: FOOTBALL_TEMPLATE.map((code, index) => ({
            name: code.name,
            hotkey: code.hotkey,
            color: code.color,
            category: code.category,
            sortOrder: index,
          })),
        },
      },
      include: { codeButtons: true },
    });
  }

  @Post("projects/:projectId/code-buttons")
  async addCode(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Body()
    body: {
      name: string;
      hotkey?: string;
      color?: string;
      category?: string;
      preRoll?: number;
      postRoll?: number;
      recordingMode?: boolean;
    },
  ) {
    await this.projects.get(req.user.organisationId, projectId);
    const count = await this.prisma.codeButton.count({ where: { projectId } });
    return this.prisma.codeButton.create({
      data: {
        projectId,
        name: body.name,
        hotkey: body.hotkey || "",
        color: body.color || "#00c853",
        category: body.category || "other",
        preRoll: body.preRoll,
        postRoll: body.postRoll,
        recordingMode: body.recordingMode || false,
        sortOrder: count,
      },
    });
  }

  @Post("projects/:projectId/tags/bulk")
  async bulkTags(
    @Req() req: { user: JwtPayload },
    @Param("projectId") projectId: string,
    @Body() body: { ids?: string[]; rating?: string },
  ) {
    await this.projects.get(req.user.organisationId, projectId);
    if (!body.ids?.length) return { updated: 0 };
    const result = await this.prisma.tag.updateMany({
      where: { projectId, id: { in: body.ids } },
      data: { rating: body.rating ?? "" },
    });
    return { updated: result.count };
  }
}
