import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { nanoid } from 'nanoid';
@Entity()
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  linkid: string;
  @Column()
  shortlinkid: string = nanoid(8);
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