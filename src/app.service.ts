import { Injectable } from '@nestjs/common';
import { AuthService } from './auth/auth.service';
import { UserRoles } from './shared/users/enum/user-roles.enum';

@Injectable()
export class AppService {
  constructor(private readonly authService: AuthService) {}

  async seed() {
    // Create default admin user
    await this.authService.createUser({
      code: 'admin',
      password: 'admin',
      name: 'Administrator',
      role: UserRoles.ADMIN,
    });
  }
}
