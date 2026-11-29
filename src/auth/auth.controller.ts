import { Controller, Post, Body,Get, Request, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { user } from './entities/user.entity';
import { Authguard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/role.decorators';
import { Role } from './enum/enum.role';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService : AuthService){

    }

    @Post('register')
    async register (@Body() registerDto : RegisterDto){
        return await this.authService.registerUser(registerDto)
    }

    @HttpCode(HttpStatus.OK)
    @Post('login')
    async login(@Body() loginDto : LoginDto){
        return await this.authService.loginUser(loginDto) 
    }

    @UseGuards(Authguard)
    @Get('getuser')
    async getUser(@Request() request:any): Promise<user|null>{
        return await this.authService.getUser(request.user.id)
    }


    @UseGuards(Authguard, RolesGuard)
    @Roles(Role.ADMIN)
    @Get('test')
    getTest(): {message:string}{
        return {
            message : "test role guard berhasil"
        }
    }

}
