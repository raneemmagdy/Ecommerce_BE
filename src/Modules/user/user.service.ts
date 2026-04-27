/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { OTPRepository, UserRepository } from '../../DB/Repository/index';
import { ChangePasswordDto, ConfirmEmailDto, RefreshTokenDto, ResetPasswordDto, SignInDto, SignUpDto, UpdateProfileDto, UserEmailDto } from "./DTO/user.dto";
import { OTPTypes, UserRoles } from "src/Common/Types";
import { emailEvent } from "src/Common/Utils/HandleEmail";
import { Compare, Decrypt, Encrypt, Hash } from "src/Common/Security";
import { TokenService } from "src/Common/Services";
import { UserDocumentType } from "src/DB/Models";

@Injectable()
export class UserService {
    constructor(private readonly _userRepository: UserRepository, private readonly _otpRepository: OTPRepository, private readonly _tokenService: TokenService) { }

    //============================================================signUp

    async signUp(body: SignUpDto) {
        const { name, email, password, DOB, phone, address, gender, role } = body;
        try {
            const userExist = await this._userRepository.findOne({ email });
            if (userExist) {
                throw new ConflictException('Email already exists');
            }
            const user = await this._userRepository.create({
                name, email, password, DOB, phone, address, gender, role
            });
            const otp = (Math.floor(1000 + Math.random() * 9000)).toString();
            await this._otpRepository.create({ OTP: Hash(otp), otpType: OTPTypes.confirmation, userId: user._id, expireIn: new Date(Date.now() + 2 * 60 * 1000) })
            emailEvent.emit('ConfirmEmail', { name, email, otp })
            return { user };
        } catch (error) {
            throw new InternalServerErrorException(error)
        }
    }
    //============================================================confirmEmail

    async confirmEmail(body: ConfirmEmailDto) {
        const { otp, email } = body;
        try {
            const user = await this._userRepository.findOne({ email, isConfirmed: { $exists: false } });
            if (!user) {
                throw new NotFoundException('User not exists Or Already Confirmed');
            }
            const otpExist = await this._otpRepository.findOne({ userId: user._id, otpType: OTPTypes.confirmation });
            if (!otpExist) {
                throw new ForbiddenException('OTP not found or already used');
            }

            if (!Compare(otp, otpExist.OTP)) {
                throw new ForbiddenException('Invalid OTP, please try again');
            }

            if (otpExist.expireIn < new Date()) {
                throw new ForbiddenException('OTP has expired, request a new one');
            }
            const newUser = await this._userRepository.findOneAndUpdate({ email }, { isConfirmed: true })
            await this._otpRepository.findOneAndDelete({ _id: otpExist._id })
            return { message: "User Confirmed Successfully", user: newUser };
        } catch (error) {
            throw new InternalServerErrorException(error)
        }
    }
    //============================================================signIn

    async signIn(body: SignInDto) {
        const { email, password } = body;
        try {
            const user = await this._userRepository.findOne({ email });
            if (!user) {
                throw new BadRequestException('In-valid email Or password');
            }
            if (user.isConfirmed == null) {
                throw new BadRequestException('Account Not Confirmed yet');
            }
            if (!Compare(password, user.password)) {
                throw new BadRequestException('In-valid email or password');
            }
            const accessToken = this._tokenService.generateToken({ email, id: user._id }, { expiresIn: '1h', secret: user.role === UserRoles.user ? process.env.ACCESS_JWT_SECRET_USER : process.env.ACCESS_JWT_SECRET_ADMIN })
            const refreshToken = this._tokenService.generateToken({ email, id: user._id }, { expiresIn: '7d', secret: user.role === UserRoles.user ? process.env.REFRESH_JWT_SECRET_USER : process.env.REFRESH_JWT_SECRET_ADMIN })
            return { message: "User Logged In Successfully", user, tokens: { accessToken, refreshToken } }
        } catch (error) {
            throw new InternalServerErrorException(error)
        }
    }
    //============================================================getProfile

    async getProfile(user: UserDocumentType) {
        try {
            const foundUser = await this._userRepository.findOne({ _id: user._id });
            if (!foundUser) {
                throw new NotFoundException("User not found");
            }
            foundUser.phone = Decrypt(foundUser.phone)
            return { message: "User profile retrieved successfully", user: foundUser }
        } catch (error) {
            throw new InternalServerErrorException(error)
        }
    }
    //============================================================GenerateAccessTokenByRefreshToken
    async refreshToken(body: RefreshTokenDto) {
        const { authorization } = body;

        const user = await this._tokenService.decodeToken({
            authorization,
            tokenType: 'refresh',
        });

        const accessToken = this._tokenService.generateToken(
            { email: user.email, id: user._id },
            {
                secret:
                    user.role === UserRoles.user
                        ? process.env.ACCESS_JWT_SECRET_USER
                        : process.env.ACCESS_JWT_SECRET_ADMIN,
                expiresIn: '1h',
            },
        );

        return {
            user,
            token: { accessToken },
        };
    }
    //============================================================forgetPassword
    async forgetPassword(body: UserEmailDto) {
        const { email } = body;

        const user = await this._userRepository.findOne({ email });

        if (!user) {
            throw new BadRequestException('Invalid Email');
        }

        if (user.isDeleted) {
            throw new BadRequestException('Account has been deleted');
        }
        const otp = (Math.floor(1000 + Math.random() * 9000)).toString();
        await this._otpRepository.create({ OTP: Hash(otp), otpType: OTPTypes.resetPassword, userId: user._id, expireIn: new Date(Date.now() + 2 * 60 * 1000) })
        emailEvent.emit('ForgetPassword', { name: user.name, email, otp })

        return {
            message: 'OTP sent successfully',
        };
    }
    //============================================================ResetPassword
    async resetPassword(body: ResetPasswordDto) {
        const { email, otp, newPassword } = body;

        try {
            const user = await this._userRepository.findOne({ email, isConfirmed: true });
            if (!user) {
                throw new NotFoundException('User not found or not confirmed');
            }

            const otpExist = await this._otpRepository.findOne({
                userId: user._id,
                otpType: OTPTypes.resetPassword,
                expireIn: { $gt: new Date() }
            });

            if (!otpExist) {
                throw new ForbiddenException('OTP not found or already used');
            }

            const isOtpValid = Compare(otp, otpExist.OTP);
            if (!isOtpValid) {
                throw new ForbiddenException('Invalid OTP, please try again');
            }

            if (otpExist.expireIn < new Date()) {
                await this._otpRepository.findOneAndDelete({ _id: otpExist._id });
                throw new ForbiddenException('OTP has expired, request a new one');
            }

            const hashedPassword = Hash(newPassword);
            await this._userRepository.findOneAndUpdate(
                { email },
                {
                    password: hashedPassword,
                    changedPasswordAt: new Date(),
                },
            );

            await this._otpRepository.findOneAndDelete({ _id: otpExist._id });

            return { message: 'Password reset successfully' };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    //============================================================changePassword
    async changePassword(user: UserDocumentType, body: ChangePasswordDto) {
        try {
            const { oldPassword, newPassword } = body;
    
            const foundUser = await this._userRepository.findOne({ _id: user._id });
            if (!foundUser) {
                throw new NotFoundException('User not found');
            }
    
            if (foundUser.isDeleted) {
                throw new BadRequestException('Account has been deleted');
            }
    
            const isMatch = Compare(oldPassword, foundUser.password);  
            if (!isMatch) {
                throw new BadRequestException('Invalid old password');
            }
    
            const hashedPassword = Hash(newPassword);
    
            const updatedUser = await this._userRepository.findOneAndUpdate(
                { _id: foundUser._id },
                {
                    password: hashedPassword,
                    changedPasswordAt: new Date(),
                }
            );
    
            return {
                message: 'Password Changed successfully',
                user: updatedUser,
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    //============================================================updateProfile
    async updateProfile(user: UserDocumentType, body: UpdateProfileDto) {
        try {
            const { name, DOB, phone, address, gender } = body;

            const foundUser = await this._userRepository.findOne({ _id: user._id });
            if (!foundUser) {
              throw new NotFoundException('User not found');
            }
        
            if (foundUser.isDeleted) {
              throw new BadRequestException('Account has been deleted');
            }
        
            if (name) foundUser.name = name;
            if (DOB) foundUser.DOB = DOB;
            if (phone) foundUser.phone = Encrypt(phone);
            if (address) foundUser.address = address;
            if (gender) foundUser.gender = gender;
        
            const updatedUser = await this._userRepository.findOneAndUpdate(
              { _id: foundUser._id },
              foundUser
            
            );
        
            return {
              message: 'Profile updated successfully',
              user: updatedUser,
            };
        } catch (error) {
            throw new InternalServerErrorException(error);
        }
    }
    


}