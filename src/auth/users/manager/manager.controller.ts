import { Roles } from '@auth/decorators/roles.decorator';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import { CreateManagerDto } from '@auth/users/user/dto/create-user.dto';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ManagerService } from './manager.service';

@Controller('auth/mamager')
export class AuthManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  create(@Body() createManagerDto: CreateManagerDto) {
    return this.managerService.create(createManagerDto);
  }
}
