import { Injectable } from '@nestjs/common';
import { validateEnv, type Env } from './env.schema.js';

@Injectable()
export class AppConfigService {
  // Kiểm tra ngay khi tạo service: cấu hình sai thì API không khởi động được
  private readonly env: Env = validateEnv(process.env);

  get<K extends keyof Env>(key: K): Env[K] {
    return this.env[key];
  }

  get corsOrigins(): string[] {
    return this.env.CORS_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }
}
