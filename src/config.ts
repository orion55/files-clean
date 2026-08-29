import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { config as loadDotenv } from 'dotenv';
import { z } from 'zod';

const envSchema = z.object({
  TARGET_DIR: z
    .string({ error: 'TARGET_DIR is required' })
    .min(1, 'TARGET_DIR is empty')
    .transform((value) => path.resolve(value))
    .refine((value) => existsSync(value) && statSync(value).isDirectory(), {
      message: 'TARGET_DIR does not exist or is not a directory',
    }),
});

export type AppConfig = {
  targetDir: string;
};

export const loadConfig = (): AppConfig => {
  loadDotenv({ quiet: true });

  const parsed = envSchema.safeParse({
    TARGET_DIR: process.env.TARGET_DIR,
  });

  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => issue.message).join('; ');
    throw new Error(details);
  }

  return { targetDir: parsed.data.TARGET_DIR };
};
