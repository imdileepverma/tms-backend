import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { RegisterUserDto } from 'src/auth/dto/registerUser.dto';
import { User } from './schemas/user.schema';
import { Model } from 'mongoose';

@Injectable()
export class UserService {
    constructor(@InjectModel(User.name) private userModel: Model<User>) { }

    async createUser(body: RegisterUserDto) {
        try {
            return await this.userModel.create({
                fname: body.fname,
                lname: body.lname,
                email: body.email,
                password: body.password
            })
        }
        catch (error) {
            const DUPLICATE_KEY_CODE = 11000;
            if (error.code === DUPLICATE_KEY_CODE) {
                throw new ConflictException('Email ' + body.email + ' is already registered. ');
            }
            throw error;
        }

    }

    async loginUser(email: string) {
        return this.userModel.findOne({ email: email })
    }

    async getUserById(id: string) {
        return await this.userModel.findOne({ _id: id }).select('-password');
    }
}
