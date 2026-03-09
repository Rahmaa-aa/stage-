import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserRole = 'representative' | 'worker' | 'volunteer';

@Schema({ timestamps: true })
export class User extends Document {
    @Prop({ required: true }) name: string;
    @Prop({ required: true }) surname: string;
    @Prop({ required: true, unique: true }) cin: string;
    @Prop({ required: true }) password: string;
    @Prop({ enum: ['representative', 'worker', 'volunteer'], default: 'volunteer' }) role: UserRole;

    // Worker-specific
    @Prop({ type: Types.ObjectId, ref: 'Tent' }) tent?: Types.ObjectId;

    // Volunteer-specific (per spec: ID, nom, prénom, nationalité, âge, métier)
    @Prop() nationality?: string;
    @Prop() age?: number;
    @Prop() métier?: string;  // profession/job
    @Prop({ type: Types.ObjectId, ref: 'Association' }) association?: Types.ObjectId;
}
export const UserSchema = SchemaFactory.createForClass(User);
