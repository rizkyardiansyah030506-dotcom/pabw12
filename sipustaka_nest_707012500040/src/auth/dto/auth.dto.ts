import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'name wajib diisi' })
  name: string;

  @IsEmail({}, { message: 'email tidak valid' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'password minimal 6 karakter' })
  password: string;
}

export class LoginDto {
  @IsEmail({}, { message: 'email tidak valid' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'password wajib diisi' })
  password: string;
}