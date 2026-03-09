import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Refugee extends Document {
    @Prop({ required: true }) name: string;
    @Prop({ required: true }) surname: string;
    @Prop({ required: true }) age: number;
    @Prop({ required: true }) nationality: string;
    @Prop({ enum: ['STABLE', 'CRITICAL', 'NEED_MEDS', 'RECOVERING'], default: 'STABLE' }) status: string;
    @Prop({ type: Types.ObjectId, ref: 'Tent' }) tent?: Types.ObjectId;
}
export const RefugeeSchema = SchemaFactory.createForClass(Refugee);
