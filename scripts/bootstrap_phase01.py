#!/usr/bin/env python3
"""Write Phase 0 + Phase 1 monorepo files. Safe to re-run."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def w(rel: str, content: str) -> None:
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.lstrip("\n") if content.startswith("\n") else content, encoding="utf-8")
    if not content.endswith("\n"):
        path.write_text(path.read_text(encoding="utf-8") + "\n", encoding="utf-8")


# ---------------------------------------------------------------------------
# Root
# ---------------------------------------------------------------------------
w("package.json", """
{
  "name": "tactiscope",
  "private": true,
  "packageManager": "pnpm@9.15.4",
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "test": "turbo run test",
    "format": "prettier --write ."
  },
  "devDependencies": {
    "@types/node": "^22.10.2",
    "eslint": "^9.17.0",
    "prettier": "^3.4.2",
    "turbo": "^2.3.3",
    "typescript": "^5.7.2"
  }
}
""")

w("pnpm-workspace.yaml", """
packages:
  - "apps/*"
  - "packages/*"
""")

w("turbo.json", """
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", "build/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {},
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "test": {
      "dependsOn": ["^build"]
    }
  }
}
""")

w("tsconfig.base.json", """
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
""")

w(".gitignore", """
node_modules
dist
build
.turbo
coverage
.env
.env.local
*.log
.DS_Store
apps/api/prisma/*.db
apps/web/playwright-report
apps/web/test-results
__pycache__
.venv
""")

w(".prettierrc", """
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 100
}
""")

w("eslint.config.js", """
import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    ignores: ["**/dist/**", "**/node_modules/**", "legacy/**"],
  },
];
""")

w(".env.example", """
# Copy to .env — never commit real secrets.

# Postgres
POSTGRES_USER=tactiscope
POSTGRES_PASSWORD=tactiscope
POSTGRES_DB=tactiscope
DATABASE_URL=postgresql://tactiscope:tactiscope@localhost:5432/tactiscope

# Redis
REDIS_URL=redis://localhost:6379

# MinIO / S3
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=tactiscope
S3_SECRET_KEY=tactiscope-secret
S3_BUCKET=tactiscope
S3_REGION=us-east-1

# API
API_PORT=3001
JWT_ACCESS_SECRET=change-me-access
JWT_REFRESH_SECRET=change-me-refresh
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=7d
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_API_KEY=change-me-ai
CORS_ORIGIN=http://localhost:5173

# Web
VITE_API_URL=http://localhost:3001

# Chat / LLM (optional; local engine used when empty)
CHAT_API_BASE_URL=
CHAT_API_KEY=
CHAT_MODEL=gpt-4o-mini

# Seed admin (local only)
SEED_ADMIN_EMAIL=admin@tactiscope.local
SEED_ADMIN_PASSWORD=ChangeMeNow!
""")

print("root files written")
