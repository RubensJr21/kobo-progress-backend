import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { LoggedUser } from '@auth/dto/playload.dto';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { Family } from './entities/family.entity';
import { FamiliesService } from './families.service';

@Controller('families')
@UseGuards(AuthGuard, RolesGuard)
export class FamiliesController {
  constructor(private readonly familiesService: FamiliesService) {}

  @Post()
  @Roles(UserRoles.MANAGER)
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createFamilyDto: CreateFamilyDto,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.familiesService.create(createFamilyDto, user);
  }

  @Get()
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER, UserRoles.ANALYST)
  findAll(@CurrentUser() user: LoggedUser) {
    if (user.role === UserRoles.ANALYST) {
      return this.familiesService.findAllOfAnalyst(user.code);
    }
    return this.familiesService.findAll();
  }

  @Get(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER, UserRoles.ANALYST)
  findOne(@Param('id') id: Family['id'], @CurrentUser() user: LoggedUser) {
    if (user.role === UserRoles.ANALYST) {
      return this.familiesService.findOneOfAnalyst(id, user.code);
    }
    return this.familiesService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER, UserRoles.ANALYST)
  update(
    @Param('id') id: Family['id'],
    @Body() updateFamilyDto: UpdateFamilyDto,
    @CurrentUser() user: LoggedUser,
  ) {
    if (user.role === UserRoles.ANALYST) {
      return this.familiesService.updateOfAnalyst(
        id,
        updateFamilyDto,
        user.code,
      );
    }
    return this.familiesService.update(id, updateFamilyDto);
  }

  @Delete(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  remove(@Param('id') id: Family['id']) {
    return this.familiesService.remove(id);
  }
}
