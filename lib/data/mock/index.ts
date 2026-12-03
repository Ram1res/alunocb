import "server-only";
import type { Account, Booking, Notification, Student, SurveyResponse } from "@/lib/types";
import { DataError, type DataLayer } from "../repositories";
import * as seed from "./seed";

/**
 * Implementação SIMULADA, em memória no servidor. O estado fica em `globalThis`
 * para sobreviver ao recarregamento do modo de desenvolvimento, e some quando o
 * servidor reinicia. Não serve para produção nem para várias instâncias.
 */
type Store = {
  accounts: Account[];
  bookings: Booking[];
  noticeReads: Map<string, Set<string>>;
  surveyResponses: SurveyResponse[];
  notifications: Notification[];
  packageChoices: Map<string, string>;
};

const g = globalThis as typeof globalThis & { __areaAlunoStore?: Store };
const store: Store = (g.__areaAlunoStore ??= {
  accounts: structuredClone(seed.accounts),
  bookings: structuredClone(seed.bookings),
  noticeReads: new Map(),
  surveyResponses: structuredClone(seed.surveyResponses),
  notifications: structuredClone(seed.notifications),
  packageChoices: new Map(),
});
store.packageChoices ??= new Map();

const now = () => new Date().toISOString();
const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
const normalizeEmail = (e: string) => e.trim().toLowerCase();

function toStudent({ password: _password, ...student }: Account): Student {
  return student;
}

function activeCount(slotId: string) {
  return store.bookings.filter((b) => b.slotId === slotId && b.status === "active").length;
}

export const mockData: DataLayer = {
  now,

  universities: {
    async listPublic() {
      return seed.universities.map(({ slug, name, shortName }) => ({ slug, name, shortName }));
    },
    async getBySlug(slug) {
      return seed.universities.find((u) => u.slug === slug) ?? null;
    },
  },

  students: {
    async findAccountByEmail(email) {
      return store.accounts.find((a) => a.email === normalizeEmail(email)) ?? null;
    },
    async getById(id) {
      const a = store.accounts.find((x) => x.id === id);
      return a ? toStudent(a) : null;
    },
    async create(input) {
      const email = normalizeEmail(input.email);
      if (store.accounts.some((a) => a.email === email)) throw new DataError("conflict", "Já existe uma conta com este e-mail.");
      const uni = seed.universities.find((u) => u.slug === input.universitySlug);
      if (!uni) throw new DataError("not-found", "Universidade não encontrada.");
      const enrollment = input.enrollment?.trim().toUpperCase();
      const onRoster = uni.roster.some((r) => (r.email && r.email === email) || (enrollment && r.enrollment === enrollment));
      const account: Account = {
        ...input,
        email,
        enrollment,
        id: uid("stu"),
        status: onRoster ? "confirmed" : "pending",
        notifications: { email: true, whatsapp: false },
        createdAt: now(),
      };
      store.accounts.push(account);
      return toStudent(account);
    },
    async updateNotifications(id, prefs) {
      const a = store.accounts.find((x) => x.id === id);
      if (!a) throw new DataError("not-found", "Aluno não encontrado.");
      a.notifications = prefs;
      return toStudent(a);
    },
    async delete(id) {
      store.accounts = store.accounts.filter((a) => a.id !== id);
      store.bookings = store.bookings.filter((b) => b.studentId !== id);
      store.surveyResponses = store.surveyResponses.filter((r) => r.studentId !== id);
      store.notifications = store.notifications.filter((n) => n.studentId !== id);
      store.noticeReads.delete(id);
      store.packageChoices.delete(id);
    },
  },

  packages: {
    async listByUniversity(slug) {
      return seed.packages.filter((p) => p.universitySlug === slug);
    },
    async choiceOf(studentId) {
      return store.packageChoices.get(studentId) ?? null;
    },
    async choose(studentId, slug, packageId) {
      const pkg = seed.packages.find((p) => p.id === packageId);
      if (!pkg || pkg.universitySlug !== slug) throw new DataError("not-found", "Pacote não encontrado.");
      store.packageChoices.set(studentId, packageId);
    },
  },

  notices: {
    async listByUniversity(slug) {
      return seed.notices
        .filter((n) => n.universitySlug === slug)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt));
    },
    async readIds(studentId) {
      return new Set(store.noticeReads.get(studentId));
    },
    async markRead(studentId, noticeId) {
      const set = store.noticeReads.get(studentId) ?? new Set<string>();
      set.add(noticeId);
      store.noticeReads.set(studentId, set);
    },
    async markAllRead(studentId, slug) {
      const set = store.noticeReads.get(studentId) ?? new Set<string>();
      seed.notices.filter((n) => n.universitySlug === slug).forEach((n) => set.add(n.id));
      store.noticeReads.set(studentId, set);
    },
  },

  bookings: {
    async listSlots(slug) {
      return seed.slots
        .filter((s) => s.universitySlug === slug)
        .map((s) => {
          const booked = activeCount(s.id);
          return { ...s, booked, remaining: Math.max(0, s.capacity - booked) };
        });
    },
    async getActiveForStudent(studentId) {
      const b = store.bookings.find((x) => x.studentId === studentId && x.status === "active");
      const slot = b && seed.slots.find((s) => s.id === b.slotId);
      return b && slot ? { ...b, slot } : null;
    },
    async book(studentId, slug, slotId) {
      const slot = seed.slots.find((s) => s.id === slotId);
      if (!slot || slot.universitySlug !== slug) throw new DataError("not-found", "Horário não encontrado.");
      const current = store.bookings.find((b) => b.studentId === studentId && b.status === "active");
      if (current?.slotId === slotId) return current;
      if (activeCount(slotId) >= slot.capacity) throw new DataError("full", "Este horário acabou de lotar. Escolha outro.");
      if (current) current.status = "cancelled"; // remarcação
      const booking: Booking = { id: uid("bk"), studentId, slotId, universitySlug: slug, status: "active", createdAt: now() };
      store.bookings.push(booking);
      return booking;
    },
    async cancel(studentId, bookingId) {
      const b = store.bookings.find((x) => x.id === bookingId);
      if (!b || b.studentId !== studentId) throw new DataError("not-found", "Reserva não encontrada.");
      b.status = "cancelled";
    },
  },

  surveys: {
    async listByUniversity(slug) {
      return seed.surveys.filter((s) => s.universitySlug === slug);
    },
    async responsesFor(studentId) {
      return store.surveyResponses.filter((r) => r.studentId === studentId);
    },
    async respond(response) {
      if (store.surveyResponses.some((r) => r.studentId === response.studentId && r.surveyId === response.surveyId)) {
        throw new DataError("conflict", "Você já respondeu esta pesquisa.");
      }
      const saved = { ...response, submittedAt: now() };
      store.surveyResponses.push(saved);
      return saved;
    },
  },

  notifications: {
    async listForStudent(studentId) {
      return store.notifications.filter((n) => n.studentId === studentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async markAllRead(studentId) {
      store.notifications.forEach((n) => {
        if (n.studentId === studentId) n.read = true;
      });
    },
  },
};
