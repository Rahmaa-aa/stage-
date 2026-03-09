import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InjectModel, getModelToken } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { User, UserSchema } from '../schemas/user.schema';

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private model: Model<User>) { }
    findAll(role?: string) {
        return this.model.find(role ? { role } : {}).select('-password').exec();
    }
}

@UseGuards(AuthGuard('jwt'))
@Controller('users')
export class UsersController {
    constructor(private svc: UsersService) { }
    @Get() findAll(@Query('role') role?: string) { return this.svc.findAll(role); }
}

@Module({
    imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
    controllers: [UsersController],
    providers: [UsersService],
    exports: [UsersService],
})
export class UsersModule { }
