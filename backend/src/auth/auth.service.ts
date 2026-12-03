import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { JwtUser } from '../common/jwt-user';
import { CreateUserDto, LoginDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>, private readonly jwt: JwtService) {}

  async login(dto: LoginDto) {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('LOWER(u.email) = LOWER(:email)', { email: dto.email })
      .getOne();
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Wrong email or password');
    }
    const payload: JwtUser = { sub: user.id, email: user.email, name: user.name, role: user.role };
    return { token: await this.jwt.signAsync(payload), user: payload };
  }

  listUsers() {
    return this.users.find({ order: { createdAt: 'ASC' } });
  }

  async createUser(dto: CreateUserDto) {
    if ((await this.users.count({ where: { email: dto.email.toLowerCase() } })) > 0) {
      throw new ConflictException('A user with this email already exists');
    }
    const user = this.users.create({
      email: dto.email.toLowerCase(),
      name: dto.name,
      role: dto.role,
      passwordHash: await bcrypt.hash(dto.password, 10),
    });
    const { passwordHash: _omit, ...saved } = await this.users.save(user);
    return saved;
  }
}
