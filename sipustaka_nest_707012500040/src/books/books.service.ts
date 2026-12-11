import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { existsSync, unlinkSync } from 'fs';
import { Repository } from 'typeorm';
import { Book } from './book.entity';
import { CreateBookDto, UpdateBookDto } from './dto/book.dto';

@Injectable()
export class BooksService {
  constructor(@InjectRepository(Book) private repo: Repository<Book>) {}

  // sembunyikan "cover", ganti dengan "cover_url" (sama seperti Laravel)
  private toJson(book: Book) {
    const { cover, loans, ...rest } = book;
    const base = process.env.APP_URL ?? 'http://localhost:3000';
    return {
      ...rest,
      cover_url: cover ? `${base}/api/books/${book.id}/cover` : null,
    };
  }

  private removeFile(path?: string | null) {
    if (path && existsSync(path)) unlinkSync(path);
  }

  private async find(id: number) {
    const book = await this.repo.findOneBy({ id });
    if (!book) throw new NotFoundException({ message: 'Buku tidak ditemukan' });
    return book;
  }

  async findAll() {
    const books = await this.repo.find({ order: { id: 'DESC' } });
    return books.map((b) => this.toJson(b));
  }

  async findOne(id: number) {
    return this.toJson(await this.find(id));
  }

  async coverPath(id: number) {
    const book = await this.find(id);
    if (!book.cover || !existsSync(book.cover)) {
      throw new NotFoundException({ message: 'Sampul tidak ditemukan' });
    }
    return book.cover;
  }

  async create(dto: CreateBookDto, file?: Express.Multer.File) {
    const book = await this.repo.save(
      this.repo.create({ ...dto, cover: file?.path ?? null }),
    );
    return this.toJson(book);
  }

  async update(id: number, dto: UpdateBookDto, file?: Express.Multer.File) {
    const book = await this.find(id);
    Object.assign(book, dto);
    if (file) {
      this.removeFile(book.cover); // hapus sampul lama
      book.cover = file.path;
    }
    return this.toJson(await this.repo.save(book));
  }

  async remove(id: number) {
    const book = await this.find(id);
    this.removeFile(book.cover);
    await this.repo.remove(book);
    return { message: 'Buku berhasil dihapus' };
  }
}