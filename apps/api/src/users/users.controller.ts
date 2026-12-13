import { Controller, Get, Inject } from '@nestjs/common';
import { UsersService } from './users.service.js';

// 생성자에 주입하는 클래스는 반드시 @Inject(Class)를 붙인다. import type으로 주입 대상을 가져오지 않는다.
@Controller('users')
export class UsersController {
  constructor(
    @Inject(UsersService) private readonly usersService: UsersService,
  ) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }
}
