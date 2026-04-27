/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsDate, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString,  IsStrongPassword,  MaxLength, MinLength } from "class-validator";
import { UserGender, UserRoles } from "src/Common/Types";

export class SignUpDto {
    @IsString()
    @IsNotEmpty({ message: 'Name is required' })
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    @MaxLength(500, { message: 'Name must not exceed 500 characters' })
    @ApiProperty({description:'Name of User'})
    name: string;

    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty({ message: 'Email is required' })
    @ApiProperty({description:'email of User'})
    email: string;

    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @IsStrongPassword({},{ message: 'Password must be strong (include uppercase, lowercase, numbers, and special characters)' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @ApiProperty({description:'Password of User'})
    password: string;

    @IsDate({ message: 'DOB must be a valid date' })
    @IsNotEmpty({ message: 'Date of birth is required' })
    @Transform(({value})=>new Date(value))
    @ApiProperty({description:'DOB of User'})
    DOB: Date;

    @IsEnum(UserRoles, { message: 'Invalid role. Options: user, admin' })
    @IsOptional()
    @ApiProperty({description:'Role of User'})
    role?: UserRoles = UserRoles.user;

    @IsString()
    @IsNotEmpty({ message: 'Phone number is required' })
    @ApiProperty({description:'Phone of User'})
    phone: string;

    @IsString()
    @IsNotEmpty({ message: 'Address is required' })
    @ApiProperty({description:'address of User'})
    address: string;

    @IsBoolean({ message: 'isDeleted must be a boolean value' })
    @IsOptional()
    @ApiPropertyOptional()
    isDeleted?: boolean;

    @IsBoolean({ message: 'isConfirmed must be a boolean value' })
    @IsOptional()
    @ApiPropertyOptional()
    isConfirmed?: boolean;

    @IsEnum(UserGender, { message: 'Invalid gender. Options: female, male' })
    @IsNotEmpty({ message: 'Gender is required' })
    @ApiProperty({description:'Gender of User'})
    gender: string;

    @IsDate({ message: 'Changed password date must be a valid date' })
    @IsOptional()
    @ApiPropertyOptional()
    changedPasswordAt?: Date;
}
export class SignInDto {
    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty({ message: 'Email is required' })
    @ApiProperty({description:'email of User'})
    email: string;

    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @IsStrongPassword({},{ message: 'Password must be strong (include uppercase, lowercase, numbers, and special characters)' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @ApiProperty({description:'Password of User'})
    password: string;

}
export class ConfirmEmailDto {
    @IsString()
    @IsNotEmpty({ message: 'OTP is required' })
    @ApiProperty({description:'OTP Code'})
    otp: string;

    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty({ message: 'Email is required' })
    @ApiProperty({description:'email of User'})
    email: string;

}


export class RefreshTokenDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({description:'Access Token'})
    authorization: string;
}
export class UserEmailDto {
    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty({ message: 'Email is required' })
    @ApiProperty({description:'email of User'})
    email: string;
}
export class ResetPasswordDto {
    @IsEmail({}, { message: 'Invalid email format' })
    @IsNotEmpty({ message: 'Email is required' })
    @ApiProperty({description:'email of User'})
    email: string;
  
    @IsString()
    @IsNotEmpty({ message: 'OTP is required' })
    @ApiProperty({description:'OTP Code'})
    otp: string;
  
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @IsStrongPassword({},{ message: 'Password must be strong (include uppercase, lowercase, numbers, and special characters)' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @ApiProperty({description:'new Password of User'})
    newPassword: string;
}
export class ChangePasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @IsStrongPassword({},{ message: 'Password must be strong (include uppercase, lowercase, numbers, and special characters)' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @ApiProperty({description:'old Password of User'})
    oldPassword: string;
  
    @IsString()
    @IsNotEmpty({ message: 'Password is required' })
    @IsStrongPassword({},{ message: 'Password must be strong (include uppercase, lowercase, numbers, and special characters)' })
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @ApiProperty({description:'new Password of User'})
    newPassword: string;
}

export class UpdateProfileDto {
    @IsString()
    @IsOptional()
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    @MaxLength(500, { message: 'Name must not exceed 500 characters' })
    @ApiPropertyOptional({description:'Name of User'})
    name: string;
  
    @IsDate({ message: 'DOB must be a valid date' })
    @IsOptional()
    @Transform(({value})=>new Date(value))
    @ApiPropertyOptional({description:'DOB of User'})
    DOB: Date;
  
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description:'Phone of User'})
    phone: string;
  
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({description:'address of User'})
    address: string;

  
    @IsEnum(UserGender, { message: 'Invalid gender. Options: female, male' })
    @IsOptional()
    @ApiPropertyOptional({description:'Gender of User'})
    gender: string;
  }