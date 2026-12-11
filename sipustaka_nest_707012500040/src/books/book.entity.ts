import {
  Column, CreateDateColumn, Entity, OneToMany,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  judul: string;

  @Column()
  penulis: string;

  @Column()
  penerbit: string;

  @Column({ type: 'int' })
  tahun_terbit: number;

  @Column({ type: 'int', default: 0 })
  stok: number;

  // lokasi file sampul di server (disembunyikan dari client)
@Column({ type: 'varchar', nullable: true })
    cover: string | null;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans: Loan[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}