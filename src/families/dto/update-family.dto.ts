import { PartialType } from '@nestjs/mapped-types';
import { FamilyDto } from './create-family.dto';

export class UpdateFamilyDto extends PartialType(FamilyDto) {}
