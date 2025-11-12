import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { customAlphabet } from 'nanoid'
const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', 10)
@Entity()
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  linkid: string;
  @Column({ type: 'varchar', length: 8 })
  shortlinkid: string = nanoid();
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
  @Column({ type: 'text', nullable: true })
  plosh: string | null;
}