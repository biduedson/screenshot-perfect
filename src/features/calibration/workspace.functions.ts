import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  VARIABLES,
  evaluateCalibration,
  type Instrument,
  type Calibration,
  type Profile,
} from "./model";
export const fetchWorkspace = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [instruments, calibrations, profile] = await Promise.all([
      context.supabase.from("instruments").select("*").order("tag"),
      context.supabase
        .from("calibrations")
        .select("*")
        .order("execution_date", { ascending: false }),
      context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
    ]);
    for (const response of [instruments, calibrations, profile])
      if (response.error) throw new Error(response.error.message);
    return {
      instruments: (instruments.data ?? []) as Instrument[],
      calibrations: (calibrations.data ?? []) as unknown as Calibration[],
      profile: profile.data as Profile | null,
    };
  });
const instrumentSchema = z
  .object({
    tag: z.string().trim().min(1).max(60),
    description: z.string().trim().min(1),
    manufacturer: z.string(),
    model: z.string(),
    serial_number: z.string(),
    location: z.string(),
    area: z.string().trim().min(1),
    variable: z.enum(VARIABLES),
    range_min: z.number().finite(),
    range_max: z.number().finite(),
    unit: z.string().trim().min(1),
    output_signal: z.string(),
    tolerance: z.number().positive(),
    frequency_months: z.number().int().min(1).max(120),
    technician: z.string(),
  })
  .refine((x) => x.range_max > x.range_min, "A faixa final deve ser maior que a inicial.");
export const saveInstrument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid().optional(), instrument: instrumentSchema }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const record = { ...data.instrument, user_id: context.userId };
    const response = data.id
      ? await context.supabase
          .from("instruments")
          .update(record)
          .eq("id", data.id)
          .select()
          .single()
      : await context.supabase.from("instruments").insert(record).select().single();
    if (response.error)
      throw new Error(
        response.error.code === "23505"
          ? "Já existe um instrumento com esta TAG."
          : response.error.message,
      );
    return response.data as Instrument;
  });
export const removeInstrument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.string().uuid().parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("instruments").delete().eq("id", data);
    if (error) throw new Error("Instrumentos com histórico de calibração não podem ser excluídos.");
    return true;
  });
const pointSchema = z.object({
  reference: z.number().finite(),
  indicated: z.number().finite(),
  uncertainty: z.number().finite().nonnegative(),
  phase: z.enum(["As Found", "As Left"]),
  cycle: z.enum(["Ascendente", "Descendente"]),
  signal: z.number().finite().nullable(),
});
export const saveCalibration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        instrument_id: z.string().uuid(),
        execution_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        technician: z.string().trim().min(1),
        company: z.string().trim().min(1),
        client: z.string().trim().min(1),
        standard: z.string().trim().min(1),
        traceability: z.string().trim().min(1),
        procedure: z.string().trim().min(1),
        ambient_temperature: z.string(),
        humidity: z.string(),
        observations: z.string(),
        points: z.array(pointSchema).min(10).max(100),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error: readError } = await context.supabase
      .from("instruments")
      .select("*")
      .eq("id", data.instrument_id)
      .single();
    if (readError) throw new Error("Instrumento não encontrado.");
    const instrument = row as Instrument;
    const evaluation = evaluateCalibration(data.points, instrument);
    if (!evaluation) throw new Error("Complete os pontos, ciclos e incertezas antes de validar.");
    const { data: record, error } = await context.supabase
      .from("calibrations")
      .insert({
        ...data,
        user_id: context.userId,
        certificate_number: `IP-${data.execution_date.slice(0, 4)}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        snapshot: JSON.parse(JSON.stringify(instrument)),
        points: JSON.parse(JSON.stringify(data.points)),
        ...evaluation,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return record as unknown as Calibration;
  });
export const saveProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        display_name: z.string().trim().min(1).max(100),
        job_title: z.string().max(100),
        company: z.string().max(160),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .upsert({ ...data, id: context.userId });
    if (error) throw new Error(error.message);
    return true;
  });
