/* eslint-disable prettier/prettier */
import { ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateCouponDto, UpdateCouponDto } from './DTO/coupon.dto';
import { UserDocumentType } from 'src/DB/Models';
import { CouponRepository } from 'src/DB/Repository/coupon.repository';
import { Types } from 'mongoose';

@Injectable()
export class CouponService {
    constructor(private readonly _couponRepository: CouponRepository) { }
    //============================================================================createCoupon
    async createCoupon(user: UserDocumentType, body: CreateCouponDto) {
        try {
            const { code, discountPercent, fromDate, toDate } = body
            if (await this._couponRepository.findOne({ code })) {
                throw new ConflictException("Code already exist")
            }

            const coupon = await this._couponRepository.create({
                code,
                discountPercent,
                fromDate,
                toDate,
                addedBy: user._id,
            })
            return { message: "Coupon Created Successfully", coupon }
        } catch (error) {
            throw new InternalServerErrorException(error)
        }
    }


    //============================================================================ updateCoupon
    async updateCoupon(user: UserDocumentType, couponId: Types.ObjectId, body: UpdateCouponDto) {
        try {
            const coupon = await this._couponRepository.findById(couponId);

            if (!coupon) {
                throw new NotFoundException('Coupon not found');
            }

            if (String(coupon.addedBy) !== String(user._id)) {
                throw new ForbiddenException('You are not allowed to update this coupon');
            }

            const { code, discountPercent, fromDate, toDate } = body;

            if (code) {
                if (code == coupon.code) {
                    throw new ConflictException('Same Coupon code, please change it to update');

                }
                const existing = await this._couponRepository.findOne({ code });
                if (existing) {
                    throw new ConflictException('Coupon code already exists');
                }
                coupon.code = code;
            }

            if (discountPercent) {
                coupon.discountPercent = discountPercent;
            }

            if (fromDate) {
                coupon.fromDate = new Date(fromDate);
            }

            if (toDate) {
                coupon.toDate = new Date(toDate);
            }

            await coupon.save();

            return {
                message: 'Coupon updated successfully',
                coupon
            };

        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }


    //============================================================================ deleteCoupon
    async deleteCoupon(user: UserDocumentType, couponId: Types.ObjectId) {
        try {
            const coupon = await this._couponRepository.findById(couponId);

            if (!coupon) {
                throw new NotFoundException('Coupon not found');
            }

            if (String(coupon.addedBy) !== String(user._id)) {
                throw new ForbiddenException('You are not allowed to delete this coupon');
            }

            const couponDeleted=await this._couponRepository.findOneAndDelete({ _id: couponId });

            return {
                message: 'Coupon deleted successfully',
                coupon:couponDeleted
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }

}
