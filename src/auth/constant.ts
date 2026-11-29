import {config} from 'dotenv'
config()
export const JwtConstant = {
    secret : process.env.JWT_SECRET
}