import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth/auth.controller.js";
import { AuthGuard } from "./auth/auth.guard.js";
import { AuthService } from "./auth/auth.service.js";
import { HealthController } from "./health.controller.js";
import { ImportController } from "./import/import.controller.js";
import { ImportService } from "./import/import.service.js";
import { OrgsController } from "./orgs/orgs.controller.js";
import { PrismaService } from "./prisma.service.js";
import { ProjectsController } from "./projects/projects.controller.js";
import { ProjectsService } from "./projects/projects.service.js";
import { RosterController } from "./roster/roster.controller.js";
import { TagsController } from "./tags/tags.controller.js";
import { TagsService } from "./tags/tags.service.js";
import { TemplatesController } from "./templates/templates.controller.js";

@Module({
  imports: [JwtModule.register({})],
  controllers: [
    HealthController,
    AuthController,
    ProjectsController,
    TagsController,
    RosterController,
    ImportController,
    OrgsController,
    TemplatesController,
  ],
  providers: [PrismaService, AuthService, AuthGuard, ProjectsService, TagsService, ImportService],
})
export class AppModule {}
