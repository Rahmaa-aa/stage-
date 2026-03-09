import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthGuard } from '@nestjs/passport';
import { Team, TeamSchema } from '../schemas/team.schema';

@Injectable()
export class TeamsService {
    constructor(@InjectModel(Team.name) private model: Model<Team>) { }
    findAll() { return this.model.find().populate('worker', '-password').populate('volunteers', '-password').populate('service').exec(); }
    findOne(id: string) { return this.model.findById(id).populate('worker', '-password').populate('volunteers', '-password').populate('service').exec(); }
    create(data: any) { return new this.model(data).save(); }
    update(id: string, data: any) { return this.model.findByIdAndUpdate(id, data, { new: true }).populate('worker', '-password').populate('volunteers', '-password').populate('service').exec(); }
    remove(id: string) { return this.model.findByIdAndDelete(id).exec(); }
}

@UseGuards(AuthGuard('jwt'))
@Controller('teams')
export class TeamsController {
    constructor(private svc: TeamsService) { }
    @Get() findAll() { return this.svc.findAll(); }
    @Get(':id') findOne(@Param('id') id: string) { return this.svc.findOne(id); }
    @Post() create(@Body() body: any) { return this.svc.create(body); }
    @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.svc.update(id, body); }
    @Delete(':id') remove(@Param('id') id: string) { return this.svc.remove(id); }
}

@Module({
    imports: [MongooseModule.forFeature([{ name: Team.name, schema: TeamSchema }])],
    controllers: [TeamsController],
    providers: [TeamsService],
})
export class TeamsModule { }
