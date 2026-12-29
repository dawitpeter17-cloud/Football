import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { AuthGuard } from "../auth/auth.guard.js";
import type { JwtPayload } from "../auth/auth.types.js";
import { ImportService } from "./import.service.js";

@Controller("import")
@UseGuards(AuthGuard)
export class ImportController {
  constructor(private readonly importer: ImportService) {}

  @Post("prototype-json")
  json(@Req() req: { user: JwtPayload }, @Body() body: unknown) {
    return this.importer.importJson(req.user.organisationId, body);
  }

  @Post("prototype-csv")
  csv(@Req() req: { user: JwtPayload }, @Body() body: { csv?: string; name?: string }) {
    return this.importer.importCsv(req.user.organisationId, body.csv || "", body.name);
  }

  @Post("prototype-xml")
  xml(@Req() req: { user: JwtPayload }, @Body() body: { xml?: string }) {
    return this.importer.importXml(req.user.organisationId, body.xml || "");
  }
}
