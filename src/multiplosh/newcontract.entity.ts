import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { customAlphabet } from 'nanoid'
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 8)
@Entity()
export class Newcontract {
    @PrimaryGeneratedColumn('uuid')
    linkid: string;
    @Column(({ type: 'varchar', length: 8 }))
    shortlinkid: string = nanoid();
    @Column()
    plosh: string;
    @Column()
    contractId: string;
    @Column()
    price: string;
    @Column()
    address: string;
    @Column()
    name: string;
    @Column()
    photoUrl: string;

}