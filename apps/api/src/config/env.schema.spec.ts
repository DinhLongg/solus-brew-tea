import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.schema.js';

const valid = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
  REDIS_URL: 'redis://localhost:6379',
};

describe('validateEnv', () => {
  it('dùng giá trị mặc định khi biến tùy chọn bị thiếu', () => {
    const env = validateEnv(valid);
    expect(env.API_PORT).toBe(4000);
    expect(env.NODE_ENV).toBe('development');
  });

  it('báo lỗi khi thiếu DATABASE_URL', () => {
    expect(() => validateEnv({ REDIS_URL: valid.REDIS_URL })).toThrow(/DATABASE_URL/);
  });

  it('báo lỗi khi cổng không hợp lệ', () => {
    expect(() => validateEnv({ ...valid, API_PORT: 'abc' })).toThrow(/API_PORT/);
  });
});
