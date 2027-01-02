import { describe, expect, it } from "vitest";
import { configDoBeacon } from "./analytics";

const TOKEN = "0123456789abcdef0123456789abcdef";

describe("configDoBeacon", () => {
  it("monta o JSON do data-cf-beacon com o token", () => {
    expect(JSON.parse(configDoBeacon(TOKEN) ?? "")).toEqual({ token: TOKEN });
  });

  it("não liga as métricas sem token (desenvolvimento e CI)", () => {
    expect(configDoBeacon(undefined)).toBeUndefined();
    expect(configDoBeacon("")).toBeUndefined();
    expect(configDoBeacon("   ")).toBeUndefined();
  });

  it("aceita espaços e maiúsculas vindos do copiar e colar", () => {
    expect(configDoBeacon(`  ${TOKEN.toUpperCase()}\n`)).toBe(JSON.stringify({ token: TOKEN }));
  });

  it("barra o build com um token fora do formato, em vez de publicar métricas quebradas", () => {
    expect(() => configDoBeacon("abc123")).toThrow(/PUBLIC_CF_WEB_ANALYTICS_TOKEN/);
    expect(() => configDoBeacon(`${TOKEN}"><script>`)).toThrow();
  });
});
