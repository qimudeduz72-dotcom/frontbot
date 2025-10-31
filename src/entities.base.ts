import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  linkid: string;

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