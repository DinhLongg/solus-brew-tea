import { config } from 'dotenv';
import { resolve } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

config({ path: resolve(process.cwd(), '../../.env') });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Danh sách quyền cốt lõi. Quyền theo chức năng sẽ bổ sung sau.
const PERMISSIONS: { code: string; description: string }[] = [
  { code: 'user:read', description: 'Xem danh sách tài khoản' },
  { code: 'user:approve', description: 'Duyệt hoặc từ chối đăng ký tài khoản' },
  { code: 'user:suspend', description: 'Khóa hoặc mở khóa tài khoản' },
  { code: 'user:assign-role', description: 'Gán hoặc đổi vai trò' },
  { code: 'staff:read-all', description: 'Xem hồ sơ nhân sự của mọi người' },
  { code: 'staff:update-hr', description: 'Sửa mã nhân sự và ngày vào làm' },
  { code: 'audit:read', description: 'Xem nhật ký hệ thống' },
  { code: 'role:manage', description: 'Chỉnh quyền của các vai trò' },
];

const ROLES: { name: string; description: string; permissions: string[] }[] = [
  {
    name: 'OWNER',
    description: 'Chủ quán, toàn quyền',
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    name: 'MANAGER',
    description: 'Quản lý',
    permissions: [
      'user:read',
      'user:approve',
      'user:suspend',
      'staff:read-all',
      'staff:update-hr',
    ],
  },
  {
    name: 'STAFF',
    description: 'Nhân viên',
    permissions: [],
  },
];

async function main() {
  // 1. Quyền: tạo mới nếu chưa có, cập nhật mô tả nếu đã có
  for (const p of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: { description: p.description },
      create: p,
    });
  }

  // 2. Vai trò và gán quyền (chỉ thêm quyền còn thiếu, không gỡ quyền đã chỉnh tay)
  for (const r of ROLES) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: { name: r.name, description: r.description, isSystem: true },
    });

    const perms = await prisma.permission.findMany({
      where: { code: { in: r.permissions } },
    });

    await prisma.rolePermission.createMany({
      data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
      skipDuplicates: true,
    });
  }

  // 3. Bộ đếm mã nhân sự (giữ nguyên giá trị nếu đã có)
  await prisma.counter.upsert({
    where: { key: 'employee_code' },
    update: {},
    create: { key: 'employee_code', value: 0 },
  });

  console.log('Seed hoàn tất: vai trò, quyền, bộ đếm mã nhân sự.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
