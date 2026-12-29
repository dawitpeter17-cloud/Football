import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("i18n", () => {
  it("keeps EN/AM/ES/FR shell strings", () => {
    expect(t("en", "analyse")).toBe("Analyse");
    expect(t("es", "projects")).toBe("Proyectos");
    expect(t("fr", "chat")).toBe("Chat IA");
    expect(t("am", "unit")).toBe("ዩኒት ላብ");
  });
});
