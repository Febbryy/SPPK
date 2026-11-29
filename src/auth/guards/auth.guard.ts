import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { JwtConstant } from '../constant';

@Injectable()
export class Authguard implements CanActivate{
    constructor(
        private jwtService : JwtService,
    ){}

    async canActivate(context : ExecutionContext): Promise<boolean>{
        const request = context.switchToHttp().getRequest()
        const token = this.extracTokenFromHeader(request)
    
    if(!token){
        throw new UnauthorizedException("Token tidak di temukan")
    }
    try{
        const payload = await this.jwtService.verifyAsync(token, {
            secret : JwtConstant.secret
        })

        request['user'] = payload;
    }catch{
        throw new UnauthorizedException("token tidak valid atau kadaluarsa")
    }
    return true
    }

    private extracTokenFromHeader(request : Request): string | undefined{
        const[type, token] = request.headers.authorization?.split(' ') ?? []
        return type === 'Bearer' ? token : undefined;

    }
}