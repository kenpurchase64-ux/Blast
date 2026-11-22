import {
  ValidatorConstraint,
  ValidatorOptions,
  ValidationArguments,
} from 'class-validator';
import { Injectable } from '@nestjs/common';

@ValidatorConstraint({ name: 'IsDateRange', async: false })
@Injectable()
export class IsDateRangeValidator {
  validate(value: any, args: ValidationArguments) {
    const dto = args.object as any;
    const startDate = dto.start_date;
    const endDate = dto.end_date;

    if (!startDate || !endDate) {
      return true;
    }

    return new Date(startDate) < new Date(endDate);
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} must be before ${args.property === 'start_date' ? 'end_date' : 'start_date'}`;
  }
}
