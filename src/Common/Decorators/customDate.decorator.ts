/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */

import {
    ValidatorConstraint,
    ValidatorConstraintInterface,
    ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsToDateAfterFromDateConstraint implements ValidatorConstraintInterface {
    validate(toDate: any, args: ValidationArguments) {
        if (toDate < args.object['fromDate']) {
            return false
        }
        return true
    }
    defaultMessage(validationArguments?: ValidationArguments): string {
        return `${validationArguments?.property} must be after ${validationArguments?.object['fromDate']} `
    }
}

@ValidatorConstraint({ async: false })
export class IsFromDateInFutureConstraint implements ValidatorConstraintInterface {
    validate(fromDate: any, args: ValidationArguments) {
        const fromDateObj = new Date(fromDate);
        return fromDateObj.getTime() >= new Date().setHours(0, 0, 0, 0);
    }
    defaultMessage(validationArguments?: ValidationArguments): string {
        return `${validationArguments?.property} must be a date in the future.`
    }
}
