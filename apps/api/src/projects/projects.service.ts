import { Injectable, NotFoundException } from "@nestjs/common";
import { FOOTBALL_TEMPLATE, codeCategory, type CreateProjectInput } from "@tactiscope/shared";
import { defaultPitch } from "@tactiscope/tactics-core";
import { PrismaService } from "../prisma.service.js";

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  list(organisationId: string) {
    return this.prisma.project.findMany({
      where: { organisationId, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      include: { teams: true, _count: { select: { tags: true } } },
    });
  }

  async get(organisationId: string, id: string) {
    const project = await this.prisma.project.findFirst({
      where: { id, organisationId, deletedAt: null },
      include: {
        teams: true,
        players: true,
        codeButtons: { orderBy: { sortOrder: "asc" } },
        tags: { include: { players: true }, orderBy: { start: "asc" } },
      },
    });
    if (!project) throw new NotFoundException("Project not found");
    return project;
  }

  async create(organisationId: string, input: CreateProjectInput) {
    const pitch = defaultPitch();
    return this.prisma.project.create({
      data: {
        organisationId,
        name: input.name,
        team1Name: input.team1Name || "Team 1",
        team2Name: input.team2Name || "Team 2",
        competition: input.competition || "",
        date: input.date || new Date().toISOString().slice(0, 10),
        pitch,
        teams: {
          create: [
            { side: "team1", name: input.team1Name || "Team 1" },
            { side: "team2", name: input.team2Name || "Team 2" },
          ],
        },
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
      include: { teams: true, codeButtons: true },
    });
  }

  async update(organisationId: string, id: string, data: Record<string, unknown>) {
    await this.get(organisationId, id);
    return this.prisma.project.update({
      where: { id },
      data: {
        name: typeof data.name === "string" ? data.name : undefined,
        competition: typeof data.competition === "string" ? data.competition : undefined,
        date: typeof data.date === "string" ? data.date : undefined,
        venue: typeof data.venue === "string" ? data.venue : undefined,
        score: typeof data.score === "string" ? data.score : undefined,
        team1Name: typeof data.team1Name === "string" ? data.team1Name : undefined,
        team2Name: typeof data.team2Name === "string" ? data.team2Name : undefined,
      },
    });
  }

  async remove(organisationId: string, id: string) {
    await this.get(organisationId, id);
    await this.prisma.project.update({ where: { id }, data: { deletedAt: new Date() } });
    return { ok: true };
  }

  async duplicate(organisationId: string, id: string) {
    const source = await this.get(organisationId, id);
    return this.prisma.project.create({
      data: {
        organisationId,
        name: `${source.name} (copy)`,
        competition: source.competition,
        date: source.date,
        venue: source.venue,
        score: source.score,
        team1Name: source.team1Name,
        team2Name: source.team2Name,
        pitch: source.pitch as object,
        teams: { create: source.teams.map((team) => ({ side: team.side, name: team.name })) },
        codeButtons: {
          create: source.codeButtons.map((code) => ({
            name: code.name,
            hotkey: code.hotkey,
            color: code.color,
            category: code.category || codeCategory(code),
            sortOrder: code.sortOrder,
          })),
        },
      },
    });
  }
}
