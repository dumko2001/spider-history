import { z } from "zod";

import { NODE_TYPES, RELATION_TYPES } from "@/lib/types";

export const nodeSchema = z.object({
  id: z.string().min(2),
  type: z.enum(NODE_TYPES),
  label: z.string().min(2),
  summary: z.string().min(12),
  time: z.object({
    start: z.number().int(),
    end: z.number().int().optional(),
    display: z.string().min(2),
    ongoing: z.boolean().optional(),
  }),
  geo: z
    .object({
      country: z.string().optional(),
      region: z.string().optional(),
      city: z.string().optional(),
      coordinates: z.tuple([z.number(), z.number()]).optional(),
    })
    .optional(),
  parents: z.array(z.string()),
  links: z.array(
    z.object({
      to: z.string(),
      relation: z.enum(RELATION_TYPES),
      note: z.string().optional(),
      weight: z.number().optional(),
    }),
  ),
  sources: z.array(
    z.object({
      title: z.string(),
      url: z.string().url(),
      publisher: z.string(),
      accessed_at: z.string(),
    }),
  ),
  aliases: z.array(z.string()),
  tags: z.array(z.string()),
  updated_at: z.string(),
  confidence: z.number().min(0).max(1),
});

export type ParsedNode = z.infer<typeof nodeSchema>;
