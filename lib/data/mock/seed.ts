import "server-only";
import type { Account, Booking, Notice, Notification, Package, Slot, Survey, SurveyResponse, University } from "@/lib/types";

/**
 * DADOS DE EXEMPLO. Nada aqui é real: nomes de pacote, datas, horários, vagas e
 * avisos foram criados só para testar as telas. Preços ficam `null` ("R$ —")
 * até o dono do projeto enviar os valores. Pessoas e e-mails são fictícios.
 */

/*
 * Universidades atendidas: só o nome em texto (sem logotipo). Cada uma tem uma
 * conta de demonstração, pacotes, prazos, horários e avisos próprios, todos de
 * EXEMPLO. A conta da Estácio está "aguardando confirmação" para mostrar esse estado.
 */
export const universities: University[] = [
  {
    slug: "idp",
    name: "IDP",
    shortName: "IDP",
    roster: [{ email: "aluno.idp@example.com", enrollment: "IDP-0001" }, { enrollment: "IDP-0002" }],
    enrollmentDeadline: "2027-02-28", // EXEMPLO
    isExample: true,
  },
  {
    slug: "ceub",
    name: "CEUB",
    shortName: "CEUB",
    roster: [{ email: "aluna.ceub@example.com", enrollment: "CEUB-0001" }, { email: "victor.ramires@example.com", enrollment: "CEUB-0003" }, { enrollment: "CEUB-0002" }],
    enrollmentDeadline: "2027-03-15", // EXEMPLO
    isExample: true,
  },
  {
    slug: "estacio",
    name: "Estácio",
    shortName: "Estácio",
    roster: [{ enrollment: "EST-0002" }],
    enrollmentDeadline: "2027-04-10", // EXEMPLO
    isExample: true,
  },
  {
    slug: "thomas-jefferson",
    name: "Thomas Jefferson",
    shortName: "Thomas Jefferson",
    roster: [{ email: "aluna.tj@example.com", enrollment: "TJ-0001" }],
    enrollmentDeadline: null, // EXEMPLO: prazo ainda não definido
    isExample: true,
  },
];

const NOW = "2026-12-01T12:00:00.000Z";

const demo = (a: Omit<Account, "password" | "consentAt" | "createdAt" | "isMinor"> & { isMinor?: boolean }): Account => ({
  isMinor: false,
  ...a,
  password: "demo1234", // SIMULAÇÃO: inseguro, não usar em produção.
  consentAt: NOW,
  createdAt: NOW,
});

export const accounts: Account[] = [
  demo({ id: "stu-idp-1", name: "Aluno Exemplo", email: "aluno.idp@example.com", universitySlug: "idp", course: "Direito, turma de exemplo", enrollment: "IDP-0001", status: "confirmed", notifications: { email: true, whatsapp: false } }),
  demo({ id: "stu-ceub-1", name: "Aluna Exemplo", email: "aluna.ceub@example.com", universitySlug: "ceub", course: "Medicina, turma de exemplo", enrollment: "CEUB-0001", status: "confirmed", notifications: { email: true, whatsapp: true } }),
  // Conta pedida pelo dono do projeto: o painel lê o nome do cadastro ("Olá, Victor Ramires").
  demo({ id: "stu-ceub-2", name: "Victor Ramires", email: "victor.ramires@example.com", universitySlug: "ceub", course: "Publicidade, turma de 2027", enrollment: "CEUB-0003", status: "confirmed", notifications: { email: true, whatsapp: true } }),
  demo({ id: "stu-est-1", name: "Aluno Exemplo", email: "aluno.estacio@example.com", universitySlug: "estacio", course: "Administração, turma de exemplo", status: "pending", notifications: { email: true, whatsapp: false } }),
  demo({ id: "stu-tj-1", name: "Aluna Exemplo", email: "aluna.tj@example.com", universitySlug: "thomas-jefferson", course: "Engenharia, turma de exemplo", enrollment: "TJ-0001", status: "confirmed", notifications: { email: false, whatsapp: true } }),
];

export const packages: Package[] = [
  { id: "idp-p1", universitySlug: "idp", name: "Pacote Completo (exemplo)", services: ["family-day", "fotografia", "album", "area-vip"], priceCents: null, recommended: true },
  { id: "idp-p2", universitySlug: "idp", name: "Pacote Família (exemplo)", services: ["family-day", "fotografia"], priceCents: null, recommended: false },
  { id: "idp-p3", universitySlug: "idp", name: "Pacote Cerimônia (exemplo)", services: ["colacao", "fotografia", "album"], priceCents: null, recommended: false },
  { id: "ceub-p1", universitySlug: "ceub", name: "Pacote Baile (exemplo)", services: ["baile", "fotografia", "album"], priceCents: null, recommended: false },
  { id: "ceub-p2", universitySlug: "ceub", name: "Pacote Formatura (exemplo)", services: ["family-day", "colacao", "baile", "fotografia", "album", "area-vip"], priceCents: null, recommended: true },
  { id: "est-p1", universitySlug: "estacio", name: "Pacote Essencial (exemplo)", services: ["family-day", "fotografia"], priceCents: null, recommended: true },
  { id: "est-p2", universitySlug: "estacio", name: "Pacote Colação (exemplo)", services: ["colacao", "fotografia"], priceCents: null, recommended: false },
  { id: "tj-p1", universitySlug: "thomas-jefferson", name: "Pacote Único (exemplo)", services: ["family-day", "fotografia", "formatura", "album"], priceCents: null, recommended: true },
];

/** Horários de EXEMPLO do Family Day. */
function slotsFor(universitySlug: string, dates: string[], times: string[], capacity: number): Slot[] {
  return dates.flatMap((date) => times.map((time) => ({ id: `${universitySlug}-${date}-${time.replace(":", "")}`, universitySlug, date, time, capacity })));
}

export const slots: Slot[] = [
  // O IDP usa o 23 de março da página de entrada.
  ...slotsFor("idp", ["2027-03-20", "2027-03-21", "2027-03-23"], ["09:00", "10:30", "14:00", "15:30"], 6),
  ...slotsFor("ceub", ["2027-04-03", "2027-04-04"], ["09:00", "11:00", "15:00"], 4),
  ...slotsFor("estacio", ["2027-04-24"], ["10:00", "14:00"], 5),
  ...slotsFor("thomas-jefferson", ["2027-05-08", "2027-05-09"], ["09:30", "13:30"], 3),
];

/** Reservas de outros alunos (fictícios), para as vagas não aparecerem todas livres. */
const others = (slotId: string, universitySlug: string, tags: string[]): Booking[] =>
  tags.map((t) => ({ id: `bk-seed-${t}`, studentId: `seed-${t}`, slotId, universitySlug, status: "active" as const, createdAt: NOW }));

export const bookings: Booking[] = [
  ...others("idp-2027-03-20-1030", "idp", ["a", "b", "c", "d", "e"]),
  ...others("idp-2027-03-20-0900", "idp", ["f", "g", "h", "i", "j", "k"]),
  ...others("ceub-2027-04-03-0900", "ceub", ["l", "m", "n", "o"]),
  ...others("thomas-jefferson-2027-05-08-0930", "thomas-jefferson", ["p", "q"]),
];

export const notices: Notice[] = [
  { id: "n-idp-1", universitySlug: "idp", title: "Adesão aos pacotes aberta (exemplo)", body: "Este é um aviso de demonstração. Os pacotes da sua turma já podem ser escolhidos nesta área.", pinned: true, publishedAt: "2026-11-28T13:00:00.000Z" },
  { id: "n-idp-2", universitySlug: "idp", title: "Horários do Family Day (exemplo)", body: "Aviso de demonstração: os horários do Family Day estão disponíveis para reserva.", pinned: false, publishedAt: "2026-11-20T13:00:00.000Z" },
  { id: "n-idp-3", universitySlug: "idp", title: "Pesquisa da turma (exemplo)", body: "Aviso de demonstração: responda a pesquisa da turma na aba Pesquisas.", pinned: false, publishedAt: "2026-11-10T13:00:00.000Z" },
  { id: "n-ceub-1", universitySlug: "ceub", title: "Baile de formatura: pesquisa aberta (exemplo)", body: "Aviso de demonstração: conte para a equipe se você vai ao baile.", pinned: true, publishedAt: "2026-11-26T13:00:00.000Z" },
  { id: "n-ceub-2", universitySlug: "ceub", title: "Prazo de adesão (exemplo)", body: "Aviso de demonstração: a adesão aos pacotes vai até 15 de março.", pinned: false, publishedAt: "2026-11-18T13:00:00.000Z" },
  { id: "n-est-1", universitySlug: "estacio", title: "Cadastros em confirmação (exemplo)", body: "Aviso de demonstração: a equipe está conferindo os cadastros da turma. A reserva do Family Day libera depois da confirmação.", pinned: true, publishedAt: "2026-11-27T13:00:00.000Z" },
  { id: "n-tj-1", universitySlug: "thomas-jefferson", title: "Bem-vindos à área do aluno (exemplo)", body: "Aviso de demonstração da turma Thomas Jefferson.", pinned: false, publishedAt: "2026-11-22T13:00:00.000Z" },
];

export const surveys: Survey[] = [
  {
    id: "s-idp-1",
    universitySlug: "idp",
    title: "Pesquisa da turma (exemplo)",
    description: "Pesquisa de demonstração para testar a tela.",
    closesAt: "2027-01-31",
    questions: [
      { id: "q1", kind: "choice", label: "Qual período prefere para o Family Day?", options: ["Manhã", "Tarde", "Tanto faz"] },
      { id: "q2", kind: "choice", label: "Quantas pessoas da família devem participar?", options: ["Até 3", "4 a 6", "Mais de 6"] },
      { id: "q3", kind: "text", label: "Algum comentário para a equipe?", maxLength: 500 },
    ],
  },
  {
    id: "s-ceub-1",
    universitySlug: "ceub",
    title: "Baile de formatura (exemplo)",
    description: "Pesquisa de demonstração.",
    closesAt: "2027-02-15",
    questions: [
      { id: "q1", kind: "choice", label: "Pretende ir ao baile?", options: ["Sim", "Não", "Ainda não sei"] },
      { id: "q2", kind: "text", label: "Alguma sugestão para o baile?", maxLength: 500 },
    ],
  },
];

export const surveyResponses: SurveyResponse[] = [];

export const notifications: Notification[] = [
  { id: "nt-1", studentId: "stu-idp-1", title: "Novo aviso fixado: adesão aos pacotes (exemplo)", href: "avisos", createdAt: "2026-11-28T13:00:00.000Z", read: false },
  { id: "nt-2", studentId: "stu-idp-1", title: "Horários do Family Day disponíveis (exemplo)", href: "family-day", createdAt: "2026-11-20T13:00:00.000Z", read: false },
  { id: "nt-3", studentId: "stu-idp-1", title: "Pesquisa da turma aberta (exemplo)", href: "pesquisas", createdAt: "2026-11-10T13:00:00.000Z", read: true },
  { id: "nt-4", studentId: "stu-ceub-1", title: "Pesquisa do baile aberta (exemplo)", href: "pesquisas", createdAt: "2026-11-26T13:00:00.000Z", read: false },
  { id: "nt-6", studentId: "stu-ceub-2", title: "Pesquisa do baile aberta (exemplo)", href: "pesquisas", createdAt: "2026-11-26T13:00:00.000Z", read: false },
  { id: "nt-5", studentId: "stu-est-1", title: "Seu cadastro está em confirmação (exemplo)", href: "perfil", createdAt: "2026-11-27T13:00:00.000Z", read: false },
];
