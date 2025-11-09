import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { nanoid } from 'nanoid';
@Entity()
export class Contract {
  @PrimaryGeneratedColumn()
  linkid: string = nanoid(8);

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