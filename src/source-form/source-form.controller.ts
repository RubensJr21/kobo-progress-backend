import { CurrentUser } from '@auth/decorators/current-user.decorator';
import { Roles } from '@auth/decorators/roles.decorator';
import { LoggedUser } from '@auth/dto/playload.dto';
import { AuthGuard } from '@auth/guards/auth.guard';
import { RolesGuard } from '@auth/guards/roles.guard';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserRoles } from '@shared/users/enum/user-roles.enum';
import { RegisterFormLinkDto } from './dto/registerFormLink.dto';
import { SourceFormService } from './source-form.service';

@Controller('source-form')
@UseGuards(AuthGuard, RolesGuard)
export class SourceFormController {
  constructor(private readonly sourceFormService: SourceFormService) {}

  @Post('')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  registerFormLink(
    @Body() body: RegisterFormLinkDto,
    @CurrentUser() user: LoggedUser,
  ) {
    return this.sourceFormService.registerFormLink(body.new_link, user);
  }

  @Post('/sync')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRoles.ADMIN, UserRoles.MANAGER)
  syncCurrentForm() {
    return this.sourceFormService.syncCurrentForm();
  }
}
