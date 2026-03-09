import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Resource extends Document {
    @Prop({ required: true, unique: true }) resourceId: string;
    @Prop({ required: true }) type: string;
    @Prop({ required: true }) quantity: number;
    @Prop({ required: true }) location: string;
    @Prop({ default: false }) isDonation: boolean;
}
export const ResourceSchema = SchemaFactory.createForClass(Resource);
