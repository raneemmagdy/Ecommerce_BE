/* eslint-disable prettier/prettier */
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Types } from "mongoose";
import { PaymentMethodTypes } from "src/Common/Types/order.types";

export class CreateOrderDto {
    @IsNotEmpty()
    @IsString()
    @ApiProperty({description:'Phone of User'})
    phone: string;
  
    @IsNotEmpty()
    @IsString()
    @ApiProperty({description:'address of User'})
    address: string;
  
    @IsNotEmpty()
    @IsEnum(PaymentMethodTypes)
    @ApiProperty({description:'Payment Method (card-cash)'})
    paymentMethod: PaymentMethodTypes;

    @IsOptional()
    @IsString()
    @ApiPropertyOptional({description:'Code Of Coupon'})
    couponCode?: string;
}
export class OrderIdDto {
    @IsNotEmpty()
    @IsMongoId() 
    orderId: Types.ObjectId;

}
