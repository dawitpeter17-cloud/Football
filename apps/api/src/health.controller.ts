import { Controller, Get } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";

@Controller()
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("health")
  async health() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { ok: true, service: "api" };
  }

  @Get("config")
  config() {
    return {
      chatConfigured: Boolean(process.env.CHAT_API_BASE_URL),
      aiServiceUrl: process.env.AI_SERVICE_URL || null,
    };
  }
}
