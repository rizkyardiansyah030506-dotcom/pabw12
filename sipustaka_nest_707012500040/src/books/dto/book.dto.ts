import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty({ message: 'judul wajib diisi' })
  judul: string;

  @IsString()
  @IsNotEmpty({ message: 'penulis wajib diisi' })
  penulis: string;

  @IsString()
  @IsNotEmpty({ message: 'penerbit wajib diisi' })
  penerbit: string;

  @Type(() => Number)
  @IsInt({ message: 'tahun_terbit harus berupa angka' })
  tahun_terbit: number;

  @Type(() => Number)
  @IsInt({ message: 'stok harus berupa angka' })
  @Min(0, { message: 'stok tidak boleh negatif' })
  stok: number;
}

// untuk ubah buku: semua field boleh tidak dikirim
export class UpdateBookDto extends PartialType(CreateBookDto) {}