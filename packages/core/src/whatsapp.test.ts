import { describe, expect, it } from "vitest";
import { linkWhatsApp, mensagemDoImovel } from "./whatsapp";

describe("linkWhatsApp", () => {
  it("vai direto ao número quando há um", () => {
    expect(linkWhatsApp({ numero: "+5593912345678", mensagem: "Olá!" })).toBe(
      "https://wa.me/5593912345678?text=Ol%C3%A1!",
    );
  });

  it("abre sem destinatário quando não há número (demonstração)", () => {
    expect(linkWhatsApp({ mensagem: "Olá" })).toBe("https://wa.me/?text=Ol%C3%A1");
  });

  it("codifica acentos, parênteses, & e quebras de linha sem perder texto", () => {
    const mensagem = "Imóvel ms-001 (Casa & quintal)\nÁrea: 140 m²?";
    const link = new URL(linkWhatsApp({ mensagem }));
    expect(link.searchParams.get("text")).toBe(mensagem);
    expect(link.href).not.toContain(" ");
  });

  it("recusa mensagem vazia", () => {
    expect(() => linkWhatsApp({ mensagem: "   " })).toThrow("não pode ficar vazia");
  });
});

describe("mensagemDoImovel", () => {
  it("cita o código e o título do imóvel", () => {
    expect(
      mensagemDoImovel("Maria", { codigo: "ms-001", titulo: "Sobrado com quintal na Aldeia" }),
    ).toBe(
      "Olá, Maria! Vi no seu site o imóvel ms-001 (Sobrado com quintal na Aldeia) e quero saber mais.",
    );
  });
});
