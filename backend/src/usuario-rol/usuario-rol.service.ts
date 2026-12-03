import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { CreateUsuarioRolDto } from './dto/create-usuario-rol.dto';
import { UpdateUsuarioRolDto } from './dto/update-usuario-rol.dto';
import { UsuarioRol } from './entities/usuario-rol.entity';

@Injectable()
export class UsuarioRolService {
  constructor(
    @InjectRepository(UsuarioRol)
    private readonly usuarioRolRepository: Repository<UsuarioRol>,
  ) {}

  async create(dto: CreateUsuarioRolDto): Promise<UsuarioRol> {
    const asignacion = this.usuarioRolRepository.create(dto);
    return this.usuarioRolRepository.save(asignacion);
  }

  async findAll(): Promise<UsuarioRol[]> {
    return this.usuarioRolRepository.find();
  }

  async findOne(id: string): Promise<UsuarioRol> {
    const asignacion = await this.usuarioRolRepository.findOne({
      where: { id_usuario_rol: id },
    });
    if (!asignacion) {
      throw new NotFoundException(`Asignación con id ${id} no encontrada`);
    }
    return asignacion;
  }

  async update(id: string, dto: UpdateUsuarioRolDto): Promise<UsuarioRol> {
    const asignacion = await this.findOne(id);
    this.usuarioRolRepository.merge(asignacion, dto);
    return this.usuarioRolRepository.save(asignacion);
  }

  async remove(id: string): Promise<void> {
    const asignacion = await this.findOne(id);
    await this.usuarioRolRepository.remove(asignacion);
  }
}
