import { z } from 'zod';

// Khai báo mọi biến môi trường API cần, kèm kiểu dữ liệu và giá trị mặc định.
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().startsWith('postgres'),
  REDIS_URL: z.string().startsWith('redis'),
  // Danh sách địa chỉ web được phép gọi API, ngăn cách bằng dấu phẩy
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://localhost:5173'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Cấu hình môi trường không hợp lệ:\n${problems}`);
  }
  return result.data;
}
