import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import { RegisterUserDto } from './dto/registerUser.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(private readonly userService: UserService,
        private jwtService: JwtService
    ) { }

    async registerUser(body: RegisterUserDto) {
        const saltOrRounds = 10;
        const hash = await bcrypt.hash(body.password, saltOrRounds);
        const user = await this.userService.createUser({
            ...body,
            password: hash
        });

        const payload = {
            sub: user._id,
            id: user._id,
            email: user.email,
            role: user.role
        }
        const token = await this.jwtService.signAsync(payload);

        const { password, ...userObj } = user.toObject();

        return {
            success: true,
            statusCode: 201,
            message: 'User registered successfully',
            data: {
                access_token: token,
                user: userObj,
            }
        };
    }

    async loginUser(body: LoginDto) {
        const user = await this.userService.loginUser(body.email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(body.password, user.password);
        if (!isMatch) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = {
            sub: user._id,
            id: user._id,
            email: user.email,
            role: user.role
        }
        const token = await this.jwtService.signAsync(payload);

        const { password, ...userObj } = user.toObject();

        return {
            success: true,
            statusCode: 200,
            message: 'Login successful',
            data: {
                access_token: token,
                user: userObj,
            }
        };
    }

}
