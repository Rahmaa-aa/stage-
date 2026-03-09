import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Team extends Document {
    @Prop({ required: true, unique: true }) number: string;
    @Prop({ type: Types.ObjectId, ref: 'User' }) worker?: Types.ObjectId;
    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] }) volunteers?: Types.ObjectId[];
    @Prop({ type: Types.ObjectId, ref: 'Service' }) service?: Types.ObjectId;
}
export const TeamSchema = SchemaFactory.createForClass(Team);
