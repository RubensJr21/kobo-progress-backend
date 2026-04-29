import { Roles } from '@auth/decorators/roles.decorator';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import { CreateAnalystDto } from '@auth/users/user/dto/create-user.dto';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AnalystService } from './analyst.service';

@Controller('auth/analyst')
export class AuthAnalystController {
  constructor(private readonly analystService: AnalystService) {}

  @UseGuards(AuthGuard, RolesGuard)
  @Post('create')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  create(@Body() createAnalystDto: CreateAnalystDto) {
    return this.analystService.create(createAnalystDto);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Get('list')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  findAll() {
    return this.analystService.findAll();
  }
}
