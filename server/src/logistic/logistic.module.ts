import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Resource, ResourceSchema } from '../schemas/resource.schema';
import { Service, ServiceSchema } from '../schemas/service.schema';

@Injectable()
export class ResourcesService {
    constructor(@InjectModel(Resource.name) private model: Model<Resource>) { }
    findAll() { return this.model.find().exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@Injectable()
export class ServicesService {
    constructor(@InjectModel(Service.name) private model: Model<Service>) { }
    findAll() { return this.model.find().populate('resources').exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).populate('resources').exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@UseGuards(AuthGuard('jwt'))
@Controller('resources')
export class ResourcesController {
    constructor(private svc: ResourcesService) { }
    @Get() findAll() { return this.svc.findAll(); }
    @Post() create(@Body() body: any) { return this.svc.create(body); }
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@UseGuards(AuthGuard('jwt'))
@Controller('services')
export class ServicesController {
    constructor(private svc: ServicesService) { }
    @Get() findAll() { return this.svc.findAll(); }
    @Post() create(@Body() body: any) { return this.svc.create(body); }
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Resource.name, schema: ResourceSchema },
            { name: Service.name, schema: ServiceSchema },
        ]),
    ],
    controllers: [ResourcesController, ServicesController],
    providers: [ResourcesService, ServicesService],
})
export class LogisticModule { }
