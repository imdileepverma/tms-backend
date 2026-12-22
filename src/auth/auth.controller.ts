import { Body, Controller, Get, Post, UseGuards, Request, NotFoundException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/registerUser.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from './auth.guard';
import { UserService } from 'src/user/user.service';

@Controller('auth')
export class AuthController {

    constructor(
        private readonly authService: AuthService,
        private readonly userService: UserService

    ) { }

    @Post('register')
    async register(@Body() body: RegisterUserDto) {
        return await this.authService.registerUser(body);
    }

    @Post('login')
    async login(@Body() body: LoginDto) {
        return await this.authService.loginUser(body);
    }

    @UseGuards(AuthGuard)
    @Get('profile')
    async getProfile(@Request() req) {
        const userId = req.user.sub;

        const user = await this.userService.getUserById(userId);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        const { password, ...userObj } = (user as any).toObject();

        return {
            success: true,
            statusCode: 200,
            message: 'Profile retrieved successfully',
            data: userObj,
        };
    }
}
