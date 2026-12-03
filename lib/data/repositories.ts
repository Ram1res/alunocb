/**
 * Interfaces da camada de dados. As telas e as Server Actions só conhecem estes
 * contratos; a implementação simulada está em ./mock. Quando o back-end real
 * chegar, basta criar outra implementação e trocá-la em ./index.ts.
 */
import type {
  Account,
  Booking,
  ISODateTime,
  Notice,
  Notification,
  Package,
  Slot,
  Student,
  Survey,
  SurveyResponse,
  University,
} from "@/lib/types";

/** O que pode ser mostrado em telas públicas (sem a lista de alunos). */
export type PublicUniversity = Pick<University, "slug" | "name" | "shortName">;

export type NewAccount = Omit<Account, "id" | "status" | "createdAt" | "notifications">;

export interface UniversityRepository {
  listPublic(): Promise<PublicUniversity[]>;
  getBySlug(slug: string): Promise<University | null>;
}

export interface StudentRepository {
  findAccountByEmail(email: string): Promise<Account | null>;
  getById(id: string): Promise<Student | null>;
  /** Cria a conta e já decide o status pela lista da universidade. */
  create(input: NewAccount): Promise<Student>;
  updateNotifications(id: string, prefs: Student["notifications"]): Promise<Student>;
  /** SIMULAÇÃO de exclusão de conta (LGPD): remove o aluno e os dados ligados a ele. */
  delete(id: string): Promise<void>;
}

export interface PackageRepository {
  listByUniversity(slug: string): Promise<Package[]>;
  /** Pacote que o aluno escolheu (a adesão é finalizada depois pela equipe). */
  choiceOf(studentId: string): Promise<string | null>;
  choose(studentId: string, slug: string, packageId: string): Promise<void>;
}

export interface NoticeRepository {
  listByUniversity(slug: string): Promise<Notice[]>;
  readIds(studentId: string): Promise<Set<string>>;
  markRead(studentId: string, noticeId: string): Promise<void>;
  markAllRead(studentId: string, slug: string): Promise<void>;
}

export type SlotWithAvailability = Slot & { booked: number; remaining: number };

export interface BookingRepository {
  listSlots(slug: string): Promise<SlotWithAvailability[]>;
  getActiveForStudent(studentId: string): Promise<(Booking & { slot: Slot }) | null>;
  /** Reserva (ou remarca, cancelando a anterior). Falha se o horário estiver lotado. */
  book(studentId: string, slug: string, slotId: string): Promise<Booking>;
  cancel(studentId: string, bookingId: string): Promise<void>;
}

export interface SurveyRepository {
  listByUniversity(slug: string): Promise<Survey[]>;
  responsesFor(studentId: string): Promise<SurveyResponse[]>;
  respond(response: Omit<SurveyResponse, "submittedAt">): Promise<SurveyResponse>;
}

export interface NotificationRepository {
  listForStudent(studentId: string): Promise<Notification[]>;
  markAllRead(studentId: string): Promise<void>;
}

export type DataLayer = {
  universities: UniversityRepository;
  students: StudentRepository;
  packages: PackageRepository;
  notices: NoticeRepository;
  bookings: BookingRepository;
  surveys: SurveyRepository;
  notifications: NotificationRepository;
  now(): ISODateTime;
};

export class DataError extends Error {
  constructor(
    public code: "not-found" | "full" | "forbidden" | "conflict",
    message: string,
  ) {
    super(message);
  }
}
