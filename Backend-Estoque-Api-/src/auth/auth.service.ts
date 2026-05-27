import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuario } from './usuario.entity';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { CreateUsuarioDto } from './dto/CreateUsuario.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    private jwtService: JwtService,
  ) {}

  async register(dto: CreateUsuarioDto) {
    console.log('Objeto completo que chegou:', dto);
    console.log('Valor exato da senha:', dto.senha);

    const existe = await this.usuarioRepository.findOneBy({ email: dto.email });

    if (existe) throw new ConflictException('Email já cadastrado');

    const hash = await bcrypt.hash(dto.senha, 10);
    const usuario = this.usuarioRepository.create({
      email: dto.email,
      senha: hash,
    });
    await this.usuarioRepository.save(usuario);
    return { mensagem: 'Usuario criado com sucesso!' };
  }

  async login(email: string, senha: string) {
    //buscar o email do usuario e verificar se ta certo
    const usuario = await this.usuarioRepository.findOneBy({ email });
    if (!usuario) throw new UnauthorizedException('Credencias Invalidas!');

    //comparar a senha informada do usuario com a senha cadastrada no banco
    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) throw new UnauthorizedException('Credencias Validas');

    const payload = { sub: usuario.id, email: usuario };
    return { access_token: this.jwtService.sign(payload) };
  }
}
