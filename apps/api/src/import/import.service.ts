import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service.js";
import {
  normalizeImportedProject,
  parsePrototypeCsv,
  parsePrototypeJson,
  parsePrototypeXml,
} from "./prototype-import.js";

@Injectable()
export class ImportService {
  constructor(private readonly prisma: PrismaService) {}

  async importJson(organisationId: string, raw: unknown) {
    const normalized = normalizeImportedProject(parsePrototypeJson(raw));
    return this.persist(organisationId, normalized);
  }

  async importCsv(organisationId: string, csv: string, name = "Imported CSV") {
    const actions = parsePrototypeCsv(csv);
    return this.persist(organisationId, {
      ...normalizeImportedProject({ name, actions }),
      actions: actions.map((action) => ({
        sourceId: undefined,
        ...action,
        generalLabels: [],
        actionLabels: [],
        playerSourceIds: [],
      })),
    });
  }

  async importXml(organisationId: string, xml: string) {
    const parsed = parsePrototypeXml(xml);
    return this.persist(organisationId, normalizeImportedProject(parsed));
  }

  private async persist(
    organisationId: string,
    data: ReturnType<typeof normalizeImportedProject>,
  ) {
    const project = await this.prisma.project.create({
      data: {
        organisationId,
        name: data.name,
        competition: data.competition,
        date: data.date,
        venue: data.venue,
        score: data.score,
        team1Name: data.team1Name,
        team2Name: data.team2Name,
        duration: data.duration,
        preRoll: data.preRoll,
        postRoll: data.postRoll,
        pitch: data.pitch as object,
        reportData: data.reportData === null || data.reportData === undefined ? undefined : (data.reportData as object),
        teams: {
          create: [
            { side: "team1", name: data.team1Name },
            { side: "team2", name: data.team2Name },
          ],
        },
      },
      include: { teams: true },
    });
    const teamId = (side: string) => project.teams.find((team) => team.side === side)?.id;
    for (const code of data.codes) {
      await this.prisma.codeButton.create({
        data: {
          projectId: project.id,
          name: code.name,
          hotkey: code.hotkey,
          color: code.color,
          category: code.category,
          sortOrder: code.sortOrder,
        },
      });
    }
    const playerMap = new Map<string, string>();
    for (const player of data.players) {
      const created = await this.prisma.player.create({
        data: {
          projectId: project.id,
          teamId: teamId(player.side),
          name: player.name,
          number: player.number,
          position: player.position,
        },
      });
      if (player.sourceId) playerMap.set(player.sourceId, created.id);
    }
    for (const action of data.actions) {
      await this.prisma.tag.create({
        data: {
          projectId: project.id,
          type: action.type,
          team: action.team,
          rating: action.rating,
          start: action.start,
          end: action.end,
          note: action.note,
          generalLabels: action.generalLabels,
          actionLabels: action.actionLabels,
          players: {
            create: action.playerSourceIds
              .map((id) => playerMap.get(id))
              .filter((id): id is string => !!id)
              .map((playerId) => ({ playerId })),
          },
        },
      });
    }
    return this.prisma.project.findUnique({
      where: { id: project.id },
      include: { teams: true, players: true, codeButtons: true, tags: true },
    });
  }
}
