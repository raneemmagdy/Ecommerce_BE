/* eslint-disable prettier/prettier */
import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, Put, UseGuards, UsePipes, ValidationPipe } from "@nestjs/common";
import { UserService } from "./user.service";
import { ChangePasswordDto, ConfirmEmailDto, RefreshTokenDto, ResetPasswordDto, SignInDto, SignUpDto, UpdateProfileDto, UserEmailDto } from "./DTO/user.dto";
import { User } from "src/Common/Decorators";
import { AuthenticationGuard } from "src/Common/Guards";
import { UserDocumentType } from "src/DB/Models";
import { ApiOperation, ApiSecurity } from "@nestjs/swagger";
@Controller('users')
export class UserController{
    constructor(private readonly _userService:UserService){}

    //============================================================signUp
    @Post('signup')
    @ApiOperation({summary:"Signup"})
    @UsePipes(new ValidationPipe())
    signUp(@Body() body:SignUpDto){
        return this._userService.signUp(body)
    }

    //============================================================confirmEmail
    @Patch('confirmEmail')
    @ApiOperation({summary:"Confirm Email"})
    @UsePipes(new ValidationPipe())
    confirmEmail(@Body() body:ConfirmEmailDto){
        return this._userService.confirmEmail(body)
    }
    //============================================================signIn
    @Post('signin')
    @ApiOperation({summary:"SignIn"})
    @HttpCode(HttpStatus.OK)
    @UsePipes(new ValidationPipe())
    signIn(@Body() body:SignInDto){
        return this._userService.signIn(body)
    }
    
    //============================================================getProfile
    @Get("profile")
    @ApiOperation({summary:"Get User Profile"})
    @UseGuards(AuthenticationGuard) 
    @ApiSecurity('user-token')
    @ApiSecurity('admin-token')
    getProfile(@User() user:UserDocumentType) {
        return this._userService.getProfile(user);
    }

    //============================================================GenerateAccessTokenByRefreshToken
    @Get('refresh-token')
    @UsePipes(new ValidationPipe({}))
    @ApiOperation({summary:"Generate Access Token By Refresh Token"})
    async refreshTokenCheck(
      @Body() body: RefreshTokenDto,
    ) {
        return await this._userService.refreshToken(body);
    }

    //============================================================forgetPassword
    @Patch('forgetPassword')
    @ApiOperation({summary:"Forget Password"})
    @UsePipes(new ValidationPipe({}))
    async forgetPassword(
      @Body() body: UserEmailDto,
    ) {
        return await this._userService.forgetPassword(body);
    }
    //============================================================resetPassword
    @Patch('resetPassword')
    @ApiOperation({summary:"Reset Password"})
    @UsePipes(new ValidationPipe({}))
    async resetPassword(
      @Body() body: ResetPasswordDto,
    ) {
        return await this._userService.resetPassword(body);
    }
    //============================================================changePassword
    @Patch('changePassword')
    @ApiOperation({summary:"Change Password"})
    @UsePipes(new ValidationPipe({}))
    @UseGuards(AuthenticationGuard) 
    async changePassword(
      @User() user :UserDocumentType,
      @Body() body: ChangePasswordDto,
    ) {
        return await this._userService.changePassword(user,body);
    }
    //============================================================updateProfile
    @Put('updateProfile')
    @ApiOperation({summary:"Update User Profile"})
    @UsePipes(new ValidationPipe({}))
    @UseGuards(AuthenticationGuard) 
    async updateProfile(
      @User() user :UserDocumentType,
      @Body() body: UpdateProfileDto,
    ) {
        return await this._userService.updateProfile(user,body);
    }



}