/* eslint-disable prettier/prettier */
import { Body, Controller, Delete, Param, Patch, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { Auth, User } from 'src/Common/Decorators';
import { UserRoles } from 'src/Common/Types';
import { UserDocumentType } from 'src/DB/Models';
import { couponIdDto, CreateCouponDto, UpdateCouponDto } from './DTO/coupon.dto';
import { ApiSecurity, ApiOperation, ApiParam } from '@nestjs/swagger';

@Controller('coupon')
export class CouponController {
  constructor(private readonly _couponService: CouponService) { }
  //============================================================================createCoupon
  @Post()
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @ApiOperation({summary:"Create Coupon"})
  @UsePipes(new ValidationPipe({}))
  async createCoupon(@User() user: UserDocumentType, @Body() body: CreateCouponDto) {
    return this._couponService.createCoupon(user, body)
  }
  //============================================================================updateCoupon
  @Patch(":couponId")
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @ApiOperation({summary:"Update Coupon By Id"})
  @ApiParam({ name: 'couponId', required: true, description: 'The ID of the Coupon' })
  @UsePipes(new ValidationPipe({}))
  async updateCoupon(@User() user: UserDocumentType,@Param() param:couponIdDto, @Body() body: UpdateCouponDto) {
    return this._couponService.updateCoupon(user, param.couponId,body)
  }
  //============================================================================deleteCoupon
  @Delete(":couponId")
  @Auth(UserRoles.admin)
  @ApiSecurity('admin-token')
  @ApiOperation({summary:"Delete Coupon By Id"})
  @ApiParam({ name: 'couponId', required: true, description: 'The ID of the Coupon' })
  async deleteCoupon(@User() user: UserDocumentType,@Param() param:couponIdDto) {
    return this._couponService.deleteCoupon(user, param.couponId)
  }

}
