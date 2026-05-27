import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import * as passportJwt from 'passport-jwt';
import { Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: passportJwt.ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // CORRIGIDO: ignore em vez de ingore
      secretOrKey: 'estoque_secret',
    });
  }

  // CORRIGIDO: validate em vez de validade
  validate(payload: { sub: number; email: string }) {
    // O retorno deste método é injetado automaticamente no objeto "request.user" do NestJS
    return { usuarioId: payload.sub, email: payload.email };
  }
}
