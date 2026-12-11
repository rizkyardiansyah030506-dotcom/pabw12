import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put,
  Res, UnprocessableEntityException, UploadedFile, UseFilters,
  UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BooksService } from './books.service';
import { CreateBookDto, UpdateBookDto } from './dto/book.dto';
import { FileSizeFilter } from './file-size.filter';

const coverUpload = FileInterceptor('cover', {
  storage: diskStorage({
    destination: './uploads/covers',
    filename: (_req, file, cb) =>
      cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + extname(file.originalname)),
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    if (!/^image\/(jpg|jpeg|png)$/.test(file.mimetype)) {
      return cb(
        new UnprocessableEntityException({
          message: 'The given data was invalid.',
          errors: { cover: ['cover harus berupa file jpg, jpeg, atau png'] },
        }),
        false,
      );
    }
    cb(null, true);
  },
});

@Controller('books')
@UseFilters(FileSizeFilter)
export class BooksController {
  constructor(private books: BooksService) {}

  // ===== PUBLIK =====
  @Get()
  findAll() {
    return this.books.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.books.findOne(id);
  }

  @Get(':id/cover')
  async cover(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const path = await this.books.coverPath(id);
    return res.sendFile(join(process.cwd(), path));
  }

  // ===== WAJIB LOGIN =====
  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(coverUpload)
  create(@Body() dto: CreateBookDto, @UploadedFile() cover?: Express.Multer.File) {
    return this.books.create(dto, cover);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  @UseInterceptors(coverUpload)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    return this.books.update(id, dto, cover);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.books.remove(id);
  }
}