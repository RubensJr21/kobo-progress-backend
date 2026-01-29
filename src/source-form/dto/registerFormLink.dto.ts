import { IsString, IsUrl } from 'class-validator';

export class RegisterFormLinkDto {
  @IsString()
  @IsUrl(
    { require_protocol: true, protocols: ['https'] },
    {
      message: 'O campo "url" deve ser uma URL válida.',
    },
  )
  new_link: string;
}
