import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Refugee, RefugeeSchema } from '../schemas/refugee.schema';

@Injectable()
export class RefugeesService {
    constructor(@InjectModel(Refugee.name) private model: Model<Refugee>) { }
    findAll(tentId?: string) {
        const filter = tentId ? { tent: tentId } : {};
        return this.model.find(filter).populate('tent').exec();
    }
    findOne(id: string) { return this.model.findById(id).populate('tent').exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@UseGuards(AuthGuard('jwt'))
@Controller('refugees')
export class RefugeesController {
    constructor(private svc: RefugeesService) { }
    @Get() findAll(@Query('tent') tent?: string) { return this.svc.findAll(tent); }
    @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
    @Post() create(@Body() body: any) { return this.svc.create(body); }
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({
    imports: [MongooseModule.forFeature([{ name: Refugee.name, schema: RefugeeSchema }])],
    controllers: [RefugeesController],
    providers: [RefugeesService],
})
export class RefugeesModule { }
