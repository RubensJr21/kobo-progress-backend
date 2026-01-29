import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import type { Request } from 'express';
import { LoggedUser, PayloadDTO } from '../dto/playload.dto';

interface CustomRequest extends Request {
  user?: PayloadDTO;
}

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): LoggedUser | undefined => {
    const request = ctx.switchToHttp().getRequest<CustomRequest>();
    const payload = request.user;
    if (!payload) return undefined;

    const { sub, ...rest } = payload;

    return {
      code: sub,
      ...rest,
    } satisfies LoggedUser;
  },
);
