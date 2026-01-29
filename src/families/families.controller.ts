import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { LoggedUser } from '@auth/dto/playload.dto';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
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
import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { FamiliesService } from './families.service';

@Controller('families')
@UseGuards(AuthGuard, RolesGuard)
export class FamiliesController {
  constructor(private readonly familiesService: FamiliesService) {}

  @Post()
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createFamilyDto: CreateFamilyDto) {
    return this.familiesService.create(createFamilyDto);
  }

  @Get()
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER, UserRoles.ANALYST)
  findAll(@CurrentUser() user: LoggedUser) {
    return this.familiesService.findAll(user);
  }

  @Get(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER, UserRoles.ANALYST)
  findOne(@Param('id') id: string, @CurrentUser() user: LoggedUser) {
    return this.familiesService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER, UserRoles.ANALYST)
  update(
    @Param('id') id: string,
    @Body() updateFamilyDto: UpdateFamilyDto,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.familiesService.update(id, updateFamilyDto, user);
  }

  @Delete(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  remove(@Param('id') id: string, @CurrentUser() user: LoggedUser) {
    return this.familiesService.remove(id, user);
  }
}
