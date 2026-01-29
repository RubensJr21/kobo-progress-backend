import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { LoggedUser } from '@auth/dto/playload.dto';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import {
  AssignAnalystToFamilyBodyDto,
  AssignAnalystToFamilyParamsDto,
} from '@families/dto/assign-analyst-to-family.dto';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { FamiliesAssignService } from './families-assign.service';

@Controller('families/assign')
@UseGuards(AuthGuard, RolesGuard)
export class FamiliesAssignController {
  constructor(private readonly familiesAssignService: FamiliesAssignService) {}

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(':id')
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  assignAnalyst(
    @Param() params: AssignAnalystToFamilyParamsDto,
    @Body() body: AssignAnalystToFamilyBodyDto,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.familiesAssignService.assignAnalyst(
      params.id,
      body.analyst_code,
      user,
    );
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(':id/request')
  @Roles(UserRoles.ANALYST)
  request(@Param('id') familyId: string, @CurrentUser() user: LoggedUser) {
    return this.familiesAssignService.requestAssign(familyId, user);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/request/:id/approve')
  @Roles(UserRoles.MANAGER)
  approveRequest(
    @Param('id', ParseIntPipe) requestId: number,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.familiesAssignService.approveAssignmentRequest(requestId, user);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Post('/request/:id/reject')
  @Roles(UserRoles.MANAGER)
  rejectRequest(
    @Param('id', ParseIntPipe) requestId: number,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.familiesAssignService.rejectAssignmentRequest(requestId, user);
  }
}
