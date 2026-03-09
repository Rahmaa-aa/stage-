import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Need, NeedSchema } from '../schemas/need.schema';

@Injectable()
export class NeedsService {
    constructor(@InjectModel(Need.name) private model: Model<Need>) { }
    findAll() { return this.model.find().populate('refugee').exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@UseGuards(AuthGuard('jwt'))
@Controller('needs')
export class NeedsController {
    constructor(private svc: NeedsService) { }
    @Get() findAll() { return this.svc.findAll(); }
    @Post() create(@Body() body: any) { return this.svc.create(body); }
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({
    imports: [MongooseModule.forFeature([{ name: Need.name, schema: NeedSchema }])],
    controllers: [NeedsController],
    providers: [NeedsService],
})
export class NeedsModule { }
