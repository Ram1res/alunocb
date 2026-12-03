import type { Service, ServiceId } from "./types";

/**
 * Catálogo de serviços. Os nomes vêm do dono do projeto. As frases são curtas e
 * factuais; as marcadas com TODO(texto) precisam de revisão antes de publicar.
 */
export const SERVICES: Record<ServiceId, Service> = {
  "family-day": {
    id: "family-day",
    name: "Family Day",
    summary: "O dia em que a família do formando faz fotos.",
  },
  fotografia: {
    id: "fotografia",
    name: "Fotografia",
    summary: "Cobertura fotográfica dos momentos da formatura.", // TODO(texto)
  },
  album: {
    id: "album",
    name: "Álbum",
    summary: "As fotos da formatura reunidas em um álbum.", // TODO(texto)
  },
  "area-vip": {
    id: "area-vip",
    name: "Área VIP",
    summary: "Espaço reservado no dia da colação de grau.", // TODO(texto)
  },
  baile: {
    id: "baile",
    name: "Baile de formatura",
    summary: "A festa de formatura da turma.", // TODO(texto)
  },
  colacao: {
    id: "colacao",
    name: "Colação de grau",
    summary: "A cerimônia de colação de grau.", // TODO(texto)
  },
  formatura: {
    id: "formatura",
    name: "Formatura",
    summary: "A organização da formatura.", // TODO(texto)
  },
};

/** Ordem de exibição: o Family Day sempre primeiro (carro-chefe). */
export const SERVICE_ORDER: ServiceId[] = ["family-day", "fotografia", "album", "area-vip", "colacao", "baile", "formatura"];
