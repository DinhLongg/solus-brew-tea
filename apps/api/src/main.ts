import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { AppConfigService } from './config/app-config.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(AppConfigService);

  app.use(helmet()); // thêm các header bảo mật chuẩn
  app.enableCors({ origin: config.corsOrigins, credentials: true }); // chỉ nhận đúng nguồn được liệt kê
  app.setGlobalPrefix('api');
  app.enableShutdownHooks(); // tắt gọn gàng khi server dừng hoặc khởi động lại

  await app.listen(config.get('API_PORT'));
}

await bootstrap();
