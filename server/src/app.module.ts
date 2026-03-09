import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RefugeesModule } from './refugees/refugees.module';
import { TentsModule } from './tents/tents.module';
import { TeamsModule } from './teams/teams.module';
import { AssociationsModule } from './associations/associations.module';
import { NeedsModule } from './needs/needs.module';
import { LogisticModule } from './logistic/logistic.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/refcamp'),
    AuthModule,
    UsersModule,
    RefugeesModule,
    TentsModule,
    TeamsModule,
    AssociationsModule,
    NeedsModule,
    LogisticModule,
  ],
})
export class AppModule { }
