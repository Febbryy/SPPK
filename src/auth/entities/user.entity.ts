import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Role } from "../enum/enum.role";
import { SoilConsultation } from "../../consultations/entities/soil-consultation.entity";

@Entity('user')
export class user {
    @PrimaryGeneratedColumn('uuid')
    id:string

    @Column({unique : true})
    name: string

    @Column({unique : true})
    email : string

    @Column()
    password : string

    @Column({
        type : 'enum',
        enum : Role,
        default : Role.USER
    })
    role : Role

    @CreateDateColumn()
    createdAt : Date

    @UpdateDateColumn()
    updatedAt : Date

    @OneToMany(() => SoilConsultation, (consultation) => consultation.user)
consultations: SoilConsultation[];
}