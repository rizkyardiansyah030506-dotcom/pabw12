import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
  ) {}

  private publicUser(u: User) {
    return { id: u.id, name: u.name, email: u.email };
  }

  async register(dto: RegisterDto) {
    const exists = await this.users.findOneBy({ email: dto.email });
    if (exists) {
      throw new ConflictException({
        message: 'Email sudah terdaftar',
      });
    }

    const user = await this.users.save(
      this.users.create({
        name: dto.name,
        email: dto.email,
        password: await bcrypt.hash(dto.password, 10),
      }),
    );

    const token = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return {
      message: 'Register berhasil',
      user: this.publicUser(user),
      token,
      access_token: token,
    };
  }

  async login(dto: LoginDto) {
    // password disembunyikan secara default, jadi harus dipilih manual
    const user = await this.users.findOne({
      where: { email: dto.email },
      select: { id: true, name: true, email: true, password: true },
    });

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException({ message: 'Email atau password salah' });
    }

    const token = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return {
      message: 'Login berhasil',
      user: this.publicUser(user),
      token,
      access_token: token,
    };
  }

  me(id: number) {
    return this.users.findOneBy({ id });
  }
}