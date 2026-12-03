import { ValueTransformer } from 'typeorm';

/** Postgres returns NUMERIC columns as strings; turn them back into numbers. */
export const numeric: ValueTransformer = {
  to: (v?: number | null) => v,
  from: (v?: string | null) => (v == null ? v : Number(v)),
};
