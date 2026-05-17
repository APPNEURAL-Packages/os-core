export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export class AppError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(message: string, options: { code?: string; statusCode?: number; details?: unknown } = {}) {
    super(message);
    this.name = "AppError";
    this.code = options.code ?? "APP_ERROR";
    this.statusCode = options.statusCode ?? 500;
    this.details = options.details;
  }
}

export class HttpError extends AppError {}

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function err<E = Error>(error: E): Result<never, E> {
  return { ok: false, error };
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${random}`;
}

export const newId = createId;

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function badRequest(message: string, details?: unknown): never {
  throw new HttpError(message, { code: "BAD_REQUEST", statusCode: 400, details });
}

export function forbidden(message = "Forbidden"): never {
  throw new HttpError(message, { code: "FORBIDDEN", statusCode: 403 });
}

export function notFound(message = "Not found"): never {
  throw new HttpError(message, { code: "NOT_FOUND", statusCode: 404 });
}

export function conflict(message = "Conflict", details?: unknown): never {
  throw new HttpError(message, { code: "CONFLICT", statusCode: 409, details });
}

export function ensureString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) badRequest(`${fieldName} is required`);
  return value.trim();
}

export function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

export function ensureNumber(value: unknown, fieldName: string, fallback?: number): number {
  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) return fallback;
    badRequest(`${fieldName} is required`);
  }
  const numberValue = Number(value);
  if (!Number.isFinite(numberValue)) badRequest(`${fieldName} must be a valid number`);
  return numberValue;
}

export function ensureBoolean(value: unknown, fieldName: string, fallback?: boolean): boolean {
  if (value === undefined || value === null || value === "") {
    if (fallback !== undefined) return fallback;
    badRequest(`${fieldName} is required`);
  }
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (["true", "1", "yes"].includes(value.toLowerCase())) return true;
    if (["false", "0", "no"].includes(value.toLowerCase())) return false;
  }
  badRequest(`${fieldName} must be a boolean`);
}

export function ensureArray<T = unknown>(value: unknown, fieldName: string): T[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) badRequest(`${fieldName} must be an array`);
  return value as T[];
}

export function ensureObject(value: unknown, fieldName: string): Record<string, unknown> {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) badRequest(`${fieldName} must be an object`);
  return value as Record<string, unknown>;
}

export function unique<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

export function normalizeCode(value: unknown, fieldName = "code"): string {
  return ensureString(value, fieldName).toUpperCase().replace(/[^A-Z0-9_-]/g, "_");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
