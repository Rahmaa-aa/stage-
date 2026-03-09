import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Need extends Document {
    @Prop({ required: true }) nomBesoin: string;
    @Prop({ required: true }) typeBesoin: string;
    @Prop({ min: 1, max: 5, default: 3 }) gravity: number;
    @Prop({ type: Types.ObjectId, ref: 'Refugee', required: true }) refugee: Types.ObjectId;
    @Prop({ default: true }) feasibility: boolean;
}
export const NeedSchema = SchemaFactory.createForClass(Need);
