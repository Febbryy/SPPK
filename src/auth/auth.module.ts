import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { user } from './entities/user.entity';
import { JwtModule } from '@nestjs/jwt';
import { JwtConstant } from './constant';
import {config} from 'dotenv';

config()

@Module({
  imports : [
    TypeOrmModule.forFeature([user]),
              JwtModule.register({
                global:true,
                secret:JwtConstant.secret,
                signOptions:{expiresIn: '7d'}
              })
            ],

  controllers: [AuthController],
  providers: [AuthService]
})
export class AuthModule {}
