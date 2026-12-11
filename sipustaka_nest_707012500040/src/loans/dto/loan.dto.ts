import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsDateString, IsIn, IsInt, IsOptional } from 'class-validator';

export class CreateLoanDto {
  @Type(() => Number)
  @IsInt({ message: 'book_id wajib diisi dan berupa angka' })
  book_id: number;

  @IsOptional()
  @IsDateString({}, { message: 'tanggal_pinjam harus format YYYY-MM-DD' })
  tanggal_pinjam?: string;
}

export class UpdateLoanDto {
  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'status harus Dipinjam atau Dikembalikan',
  })
  status?: string;

  @IsOptional()
  @IsDateString({}, { message: 'tanggal_kembali harus format YYYY-MM-DD' })
  tanggal_kembali?: string;
}