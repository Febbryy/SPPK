import{IsString, IsNotEmpty,IsUUID} from "class-validator"

export class FindUserById{
    @IsNotEmpty()
    @IsString()
    @IsUUID()
    id:string
}