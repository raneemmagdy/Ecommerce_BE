/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CouponController } from './coupon.controller';
import { CouponModel } from 'src/DB/Models';
import { CouponRepository } from 'src/DB/Repository/coupon.repository';

@Module({
  imports:[CouponModel],
  controllers: [CouponController],
  providers: [CouponService,CouponRepository],
})
export class CouponModule {}
