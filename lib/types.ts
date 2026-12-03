/**
 * Tipos centrais da Área do Aluno. Foram pensados também para o futuro painel da
 * equipe: subir listas de alunos, criar pacotes por universidade, abrir horários
 * do Family Day e publicar avisos.
 */

/** Data no formato AAAA-MM-DD (sem fuso). */
export type ISODate = string;
/** Data e hora em ISO 8601. */
export type ISODateTime = string;

export type ServiceId =
  | "family-day"
  | "fotografia"
  | "album"
  | "area-vip"
  | "baile"
  | "colacao"
  | "formatura";

export type Service = {
  id: ServiceId;
  name: string;
  /** Uma frase factual. Textos sem fonte ficam marcados como TODO(texto) nos dados. */
  summary: string;
};

/** Aluno pré-aprovado: linha da lista que a equipe sobe para cada universidade. */
export type RosterEntry = {
  email?: string;
  enrollment?: string;
};

export type University = {
  slug: string;
  name: string;
  shortName: string;
  /** Lista usada para confirmar o cadastro automaticamente. */
  roster: RosterEntry[];
  /** Data limite de adesão aos pacotes, quando houver. */
  enrollmentDeadline: ISODate | null;
  /** Dados de exemplo ficam marcados para nunca passarem por reais. */
  isExample: boolean;
};

export type Package = {
  id: string;
  universitySlug: string;
  name: string;
  services: ServiceId[];
  /** Em centavos. `null` = preço ainda não definido (a tela mostra "R$ —"). */
  priceCents: number | null;
  recommended: boolean;
  notes?: string;
};

export type StudentStatus = "confirmed" | "pending";

export type Student = {
  id: string;
  name: string;
  email: string;
  universitySlug: string;
  course?: string;
  enrollment?: string;
  isMinor: boolean;
  status: StudentStatus;
  consentAt: ISODateTime;
  notifications: { email: boolean; whatsapp: boolean };
  createdAt: ISODateTime;
};

/** Conta = aluno + credencial. Nunca sai da camada de dados. */
export type Account = Student & {
  /** SIMULAÇÃO: senha em texto. Inseguro, não usar em produção. */
  password: string;
};

export type Notice = {
  id: string;
  universitySlug: string;
  title: string;
  body: string;
  pinned: boolean;
  publishedAt: ISODateTime;
};

export type Slot = {
  id: string;
  universitySlug: string;
  date: ISODate;
  /** HH:MM */
  time: string;
  capacity: number;
};

export type BookingStatus = "active" | "cancelled";

export type Booking = {
  id: string;
  studentId: string;
  slotId: string;
  universitySlug: string;
  status: BookingStatus;
  createdAt: ISODateTime;
};

export type SurveyQuestion =
  | { id: string; kind: "choice"; label: string; options: string[] }
  | { id: string; kind: "text"; label: string; maxLength: number };

export type Survey = {
  id: string;
  universitySlug: string;
  title: string;
  description: string;
  questions: SurveyQuestion[];
  closesAt: ISODate | null;
};

export type SurveyResponse = {
  surveyId: string;
  studentId: string;
  answers: Record<string, string>;
  submittedAt: ISODateTime;
};

export type Notification = {
  id: string;
  studentId: string;
  title: string;
  href?: string;
  createdAt: ISODateTime;
  read: boolean;
};

/** O que vai no cookie de sessão. Só o necessário para decidir acesso. */
export type Session = {
  studentId: string;
  universitySlug: string;
  name: string;
};
