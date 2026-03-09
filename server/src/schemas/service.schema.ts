import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Service extends Document {
    @Prop({ required: true }) name: string;
    @Prop({ required: true }) type: string;

    // Per spec: "Un service nécessite des ressources"
    @Prop({ type: [{ type: Types.ObjectId, ref: 'Resource' }], default: [] }) resources: Types.ObjectId[];
}
export const ServiceSchema = SchemaFactory.createForClass(Service);
