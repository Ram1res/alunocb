import "server-only";
import { mockData } from "./mock";
import type { DataLayer } from "./repositories";

/** Ponto único de troca: quando o back-end real existir, troque `mockData` aqui. */
export const data: DataLayer = mockData;
export const IS_DEMO_DATA = true;
export type { PublicUniversity, SlotWithAvailability } from "./repositories";
export { DataError } from "./repositories";
