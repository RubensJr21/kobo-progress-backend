import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { LoggedUser } from '@auth/dto/playload.dto';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RegisterFormIdDto } from './dto/registerFormId.dto';
import { SourceFormService } from './source-form.service';

@Controller('source-form')
@UseGuards(AuthGuard, RolesGuard)
export class SourceFormController {
  constructor(private readonly sourceFormService: SourceFormService) {}

  @Post('')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  registerFormId(
    @Body() body: RegisterFormIdDto,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.sourceFormService.registerFormId(body.new_id, user);
  }

  @Post('/sync')
  // @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  syncCurrentForm() {
    return this.sourceFormService.syncCurrentForm();
  }
}
