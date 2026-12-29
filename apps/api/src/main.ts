import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173", credentials: true });
  const swagger = new DocumentBuilder()
    .setTitle("TactiScope API")
    .setDescription("Phase 1 REST surface for auth, projects, tagging, and prototype import.")
    .setVersion("0.1.0")
    .addBearerAuth()
    .build();
  SwaggerModule.setup("docs", app, SwaggerModule.createDocument(app, swagger));
  const port = Number(process.env.API_PORT || 3001);
  await app.listen(port, "0.0.0.0");
}

void bootstrap();
