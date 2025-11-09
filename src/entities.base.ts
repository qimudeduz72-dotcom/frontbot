import { Entity, Column } from 'typeorm';
import { nanoid } from 'nanoid';

@Entity()
export class Contract {
  @Column({ type: 'varchar', length: 8, primary: true })
  linkid: string = nanoid(8);  // Генерация короткого ID с nanoid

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
