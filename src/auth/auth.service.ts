import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { user } from './entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { Role } from './enum/enum.role';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(user)
        private userRepository: Repository<user>,
        private jwtService: JwtService
    ){}

    async registerUser(registerDto:RegisterDto): Promise<{message : string}>{
        const hashPassword = await  bcrypt.hash(registerDto.password, 10) //encryption password
        const userEmail = await this.userRepository.findOneBy({email: registerDto.email})
        const userName = await this.userRepository.findOneBy({name: registerDto.name})


        /**validasi email dan username apakah sudah di gunakna atau blm */
         if(userEmail){
            throw new ConflictException("Email Sudah di gunakan")
         }
         if(userName){
            throw new ConflictException("Nama Sudah di gunakan")
         }
         
         /**menentukan role untuk user jika blm ada user 1 pun role akanmenjadi admin dan akan menjadi user biasa jika sudah ada admin */
         const userData = await this.userRepository.find()
         const roleUser:Role = userData.length === 0 ? Role.ADMIN : Role.USER 

         const newUser = await this.userRepository.create({
            ...registerDto,
            password: hashPassword,
            role: roleUser
         })
         await this.userRepository.save(newUser)

         return {
            message : "Register berhasil"
         }
    }

    async loginUser(loginDto : LoginDto ): Promise<{access_token : string}>{
      const user = await this.userRepository.findOne({where : {email:loginDto.email}}) //ambil nilai berdasarkan user dan email yang di gunakan untuk login
     
      if(!user){
         throw new UnauthorizedException("invalid credentials")//error 401 menggunakan UnauthorizedException
      }

      if(!(await bcrypt.compare(loginDto.password, user.password))){
         throw new UnauthorizedException("invalid credentials")
      }

      const payLoad = {id: user.id, email: user.email, role: user.role}

      return {
         access_token: await this.jwtService.signAsync(payLoad)
      }
    }

    async getUser(id: string):Promise<user|null>{
      const user = await this.userRepository.findOneBy({id})
      if(user?.password){
         user.password = "************"
      }
      return user;
    }
}

