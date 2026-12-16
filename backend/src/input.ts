import type { Context } from "hono";
import { z } from "zod";

export const instant = z.iso.datetime({ offset: true }).transform((text) => new Date(text).toISOString());

export const localDate = z.iso.date();

export const idParam = z.string().regex(/^\d+$/).transform(Number);

export const decimalParam = z.string().regex(/^-?\d+(\.\d+)?$/).transform(Number);

export function pathId(c: Context): number | undefined {
  const result = idParam.safeParse(c.req.param("id"));
  return result.success ? result.data : undefined;
}

export function readQuery<T>(c: Context, schema: z.ZodType<T>): T | undefined {
  const result = schema.safeParse(c.req.query());
  return result.success ? result.data : undefined;
}

export async function readBody<T>(c: Context, schema: z.ZodType<T>): Promise<T | undefined> {
  const body = await c.req.json().catch(() => undefined);
  const result = schema.safeParse(body);
  return result.success ? result.data : undefined;
}
