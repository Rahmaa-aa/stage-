import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Association extends Document {
    @Prop({ required: true, unique: true }) name: string;
    @Prop({ required: true }) headquarters: string;
    @Prop({ required: true }) domain: string;
    @Prop({ required: true }) zone: string;

    // Per spec: "associations encadrent et regroupent des volontaires"
    @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] }) volunteers: Types.ObjectId[];
}
export const AssociationSchema = SchemaFactory.createForClass(Association);
