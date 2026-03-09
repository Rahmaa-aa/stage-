import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Tent, TentSchema } from '../schemas/tent.schema';

@Injectable()
export class TentsService {
    constructor(@InjectModel(Tent.name) private model: Model<Tent>) { }
    findAll(workerId?: string) {
        const filter = workerId ? { worker: workerId } : {};
        return this.model.find(filter).populate('worker', '-password').exec();
    }
    findOne(id: string) { return this.model.findById(id).populate('worker', '-password').exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@UseGuards(AuthGuard('jwt'))
@Controller('tents')
export class TentsController {
    constructor(private svc: TentsService) { }
    @Get() findAll(@Query('worker') worker?: string) { return this.svc.findAll(worker); }
    @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
    @Post() create(@Body() body: any) { return this.svc.create(body); }
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({
    imports: [MongooseModule.forFeature([{ name: Tent.name, schema: TentSchema }])],
    controllers: [TentsController],
    providers: [TentsService],
})
export class TentsModule { }
