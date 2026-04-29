import { Roles } from '@auth/decorators/roles.decorator';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import { CreateAdminDto } from '@auth/users/user/dto/create-user.dto';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('auth/admin')
export class AuthAdminController {
  constructor(private readonly adminService: AdminService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRoles.ADMIN)
  async create(@Body() createAdminDto: CreateAdminDto) {
    return this.adminService.create(createAdminDto);
  }
}
