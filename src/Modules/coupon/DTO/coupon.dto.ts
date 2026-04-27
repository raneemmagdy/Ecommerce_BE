/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsString, IsNotEmpty,Min, Max,  IsOptional, Length, IsNumber, IsPositive, IsDate, Validate, IsMongoId } from 'class-validator';
import { Types } from 'mongoose';
import { IsFromDateInFutureConstraint, IsToDateAfterFromDateConstraint } from 'src/Common/Decorators/customDate.decorator';

export class CreateCouponDto {
  
  @IsString()
  @IsNotEmpty()
  @Length(2,10)
  @ApiProperty({description:'Code of Coupon'})
  code: string; 

  @IsNumber()
  @Type(()=>Number)
  @Min(1)
  @Max(100)
  @IsPositive()
  @IsNotEmpty()
  @ApiProperty({description:'Discount Percent of Coupon'})
  discountPercent: number;

  @IsDate()
  @Transform(({value})=>new Date(value))
  @IsNotEmpty()
  @Validate(IsFromDateInFutureConstraint)
  @ApiProperty({description:'fromDate of Coupon'})
  fromDate: Date;

  @IsDate()
  @Transform(({value})=>new Date(value))
  @IsNotEmpty()
  @ApiProperty({description:'toDate of Coupon'})
  @Validate(IsToDateAfterFromDateConstraint)
  toDate: Date;


}
export class UpdateCouponDto {
  
  @IsString()
  @IsOptional()
  @Length(2,10)
  @ApiPropertyOptional({description:'Code of Coupon'})
  code: string; 

  @IsNumber()
  @Type(()=>Number)
  @Min(1)
  @Max(100)
  @IsPositive()
  @IsOptional()
  @ApiPropertyOptional({description:'Discount Percent of Coupon'})
  discountPercent: number;

  @IsDate()
  @Transform(({value})=>new Date(value))
  @IsOptional()
  @Validate(IsFromDateInFutureConstraint)
  @ApiPropertyOptional({description:'fromDate of Coupon'})
  fromDate: Date;

  @IsDate()
  @Transform(({value})=>new Date(value))
  @IsOptional()
  @Validate(IsToDateAfterFromDateConstraint)
  @ApiPropertyOptional({description:'toDate of Coupon'})
  toDate: Date;


}
export class couponIdDto{
        @IsMongoId()
        couponId: Types.ObjectId;
}