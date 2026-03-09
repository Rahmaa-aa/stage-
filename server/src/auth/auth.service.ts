import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../schemas/user.schema';
import { Association } from '../schemas/association.schema';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(User.name) private userModel: Model<User>,
        @InjectModel(Association.name) private associationModel: Model<Association>,
        private jwtService: JwtService,
    ) { }

    async register(data: any) {
        const exists = await this.userModel.findOne({ cin: data.cin });
        if (exists) throw new ConflictException('CIN already registered');

        const password = await bcrypt.hash(data.password, 10);
        const user = await new this.userModel({ ...data, password }).save();

        // If volunteer with an association: push userId into association.volunteers[]
        if (data.role === 'volunteer' && data.association) {
            await this.associationModel.findByIdAndUpdate(
                data.association,
                { $addToSet: { volunteers: user._id } },
            );
        }

        const { password: _, ...userObj } = user.toObject();
        const access_token = this.jwtService.sign({ sub: user._id, role: user.role });
        return { access_token, user: userObj };
    }

    async login(data: any) {
        const user = await this.userModel.findOne({ cin: data.cin })
            .populate('association', 'name');
        if (!user) throw new UnauthorizedException('Invalid credentials');
        const valid = await bcrypt.compare(data.password, user.password);
        if (!valid) throw new UnauthorizedException('Invalid credentials');
        const { password: _, ...userObj } = user.toObject();
        const access_token = this.jwtService.sign({ sub: user._id, role: user.role });
        return { access_token, user: userObj };
    }
}
