import { IsString,IsNotEmpty, IsEmail, Matches, MinLength, IsEnum, IsOptional } from "class-validator";
import { Role } from "../enum/enum.role";

export class RegisterDto{
    @IsString()
    @IsNotEmpty()
    name : string

    @IsEmail()
    @IsNotEmpty()
    email : string

    @IsNotEmpty()
    @MinLength(8)
    @Matches(/[A-Z]/, {
        message : "password harus ada huruf kapital"
    })
    @Matches(/[0-9]/, {
        message : "password harus ada angka"
    })
    @Matches(/[^A-Za-z0-9]/, {
        message : "password harus ada Character special"
    })
    password : string

    @IsOptional()
    @IsEnum(Role)
    Role : Role
}