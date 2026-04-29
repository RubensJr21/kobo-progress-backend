import { AdminService } from '@auth/users/admin/admin.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  constructor(private readonly adminService: AdminService) {}

  async seed() {
    // Create default admin user
    await this.adminService.create({
      code: 'admin',
      password: 'admin',
      name: 'Administrator',
    });
  }
}
