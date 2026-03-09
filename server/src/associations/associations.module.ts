import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Association, AssociationSchema } from '../schemas/association.schema';

@Injectable()
export class AssociationsService {
    constructor(@InjectModel(Association.name) private model: Model<Association>) { }
    // Public read — volunteers need this on signup without being logged in
    findAll() { return this.model.find().populate('volunteers', 'name surname').exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@Controller('associations')
export class AssociationsController {
    constructor(private svc: AssociationsService) { }

    // ✅ No JWT guard on GET — allows signup page to fetch associations without auth
    @Get() findAll() { return this.svc.findAll(); }

    // All write operations still require authentication
    @UseGuards(AuthGuard('jwt'))
    @Post() create(@Body() body: any) { return this.svc.create(body); }

    @UseGuards(AuthGuard('jwt'))
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }

    @UseGuards(AuthGuard('jwt'))
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({
    imports: [MongooseModule.forFeature([{ name: Association.name, schema: AssociationSchema }])],
    controllers: [AssociationsController],
    providers: [AssociationsService],
})
export class AssociationsModule { }
