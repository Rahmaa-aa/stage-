import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Tent extends Document {
    @Prop({ required: true, unique: true }) number: string;
    @Prop({ required: true }) capacity: number;
    @Prop({ type: Types.ObjectId, ref: 'User' }) worker?: Types.ObjectId;
}
export const TentSchema = SchemaFactory.createForClass(Tent);
