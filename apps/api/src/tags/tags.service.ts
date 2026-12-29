import { Injectable, NotFoundException } from "@nestjs/common";
import type { CreateTagInput } from "@tactiscope/shared";
import { PrismaService } from "../prisma.service.js";
import { ProjectsService } from "../projects/projects.service.js";

@Injectable()
export class TagsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projects: ProjectsService,
  ) {}

  async list(organisationId: string, projectId: string, query: { team?: string; type?: string; q?: string }) {
    await this.projects.get(organisationId, projectId);
    return this.prisma.tag.findMany({
      where: {
        projectId,
        team: query.team || undefined,
        type: query.type || undefined,
        OR: query.q
          ? [{ note: { contains: query.q, mode: "insensitive" } }, { type: { contains: query.q, mode: "insensitive" } }]
          : undefined,
      },
      include: { players: true },
      orderBy: { start: "asc" },
    });
  }

  async create(organisationId: string, projectId: string, input: CreateTagInput) {
    const project = await this.projects.get(organisationId, projectId);
    const code = project.codeButtons.find((item) => item.name === input.type || item.id === input.codeButtonId);
    return this.prisma.tag.create({
      data: {
        projectId,
        type: input.type,
        team: input.team,
        rating: input.rating,
        start: input.start,
        end: input.end,
        note: input.note,
        generalLabels: input.generalLabels,
        actionLabels: input.actionLabels,
        codeButtonId: code?.id,
        players: { create: input.playerIds.map((playerId) => ({ playerId })) },
      },
      include: { players: true },
    });
  }

  async update(organisationId: string, projectId: string, tagId: string, input: Partial<CreateTagInput>) {
    await this.projects.get(organisationId, projectId);
    const tag = await this.prisma.tag.findFirst({ where: { id: tagId, projectId } });
    if (!tag) throw new NotFoundException("Tag not found");
    if (input.playerIds) {
      await this.prisma.tagPlayer.deleteMany({ where: { tagId } });
    }
    return this.prisma.tag.update({
      where: { id: tagId },
      data: {
        type: input.type,
        team: input.team,
        rating: input.rating,
        start: input.start,
        end: input.end,
        note: input.note,
        generalLabels: input.generalLabels,
        actionLabels: input.actionLabels,
        players: input.playerIds
          ? { create: input.playerIds.map((playerId) => ({ playerId })) }
          : undefined,
      },
      include: { players: true },
    });
  }

  async remove(organisationId: string, projectId: string, tagId: string) {
    await this.projects.get(organisationId, projectId);
    await this.prisma.tag.deleteMany({ where: { id: tagId, projectId } });
    return { ok: true };
  }
}
