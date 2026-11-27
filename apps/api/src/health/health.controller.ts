import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'up', time: new Date().toISOString() };
    } catch {
      // Không trả chi tiết lỗi ra ngoài để tránh lộ thông tin hệ thống
      throw new ServiceUnavailableException({ status: 'error', database: 'down' });
    }
  }
}
