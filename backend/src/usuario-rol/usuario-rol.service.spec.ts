import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateUsuarioRolDto } from './dto/create-usuario-rol.dto';
import { UpdateUsuarioRolDto } from './dto/update-usuario-rol.dto';
import { UsuarioRol } from './entities/usuario-rol.entity';
import { UsuarioRolService } from './usuario-rol.service';

describe('UsuarioRolService', () => {
  let service: UsuarioRolService;
  const asignacion: UsuarioRol = {
    id_usuario_rol: '660e8400-e29b-41d4-a716-446655440001',
    id_usuario: '660e8400-e29b-41d4-a716-446655440002',
    id_rol: '660e8400-e29b-41d4-a716-446655440003',
    fecha_asignacion: new Date('2026-01-01T00:00:00Z'),
    estado: true,
  };

  const mockRepo = {
    create: jest.fn<(...args: any[]) => any>(),
    find: jest.fn<(...args: any[]) => Promise<any>>(),
    findOne: jest.fn<(...args: any[]) => Promise<any>>(),
    merge: jest.fn<(...args: any[]) => any>(),
    save: jest.fn<(...args: any[]) => Promise<any>>(),
    remove: jest.fn<(...args: any[]) => Promise<any>>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioRolService,
        { provide: getRepositoryToken(UsuarioRol), useValue: mockRepo },
      ],
    }).compile();
    service = module.get<UsuarioRolService>(UsuarioRolService);
  });

  it('crea y guarda una asignación', async () => {
    const dto: CreateUsuarioRolDto = {
      id_usuario: asignacion.id_usuario,
      id_rol: asignacion.id_rol,
    };
    mockRepo.create.mockReturnValue(asignacion);
    mockRepo.save.mockResolvedValue(asignacion);

    await expect(service.create(dto)).resolves.toEqual(asignacion);
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
    expect(mockRepo.save).toHaveBeenCalledWith(asignacion);
  });

  it('lista las asignaciones', async () => {
    mockRepo.find.mockResolvedValue([asignacion]);
    await expect(service.findAll()).resolves.toEqual([asignacion]);
  });

  it('busca una asignación por id', async () => {
    mockRepo.findOne.mockResolvedValue(asignacion);
    await expect(service.findOne(asignacion.id_usuario_rol)).resolves.toEqual(
      asignacion,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_usuario_rol: asignacion.id_usuario_rol },
    });
  });

  it('rechaza con NotFoundException si no existe la asignación', async () => {
    mockRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne(asignacion.id_usuario_rol)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('actualiza una asignación existente', async () => {
    const dto: UpdateUsuarioRolDto = { estado: false };
    const actualizada = { ...asignacion, ...dto };
    mockRepo.findOne.mockResolvedValue(asignacion);
    mockRepo.merge.mockImplementation((entity: UsuarioRol, update: UpdateUsuarioRolDto) =>
      Object.assign(entity, update),
    );
    mockRepo.save.mockResolvedValue(actualizada);

    await expect(
      service.update(asignacion.id_usuario_rol, dto),
    ).resolves.toEqual(actualizada);
    expect(mockRepo.merge).toHaveBeenCalledWith(asignacion, dto);
  });

  it('elimina una asignación existente', async () => {
    mockRepo.findOne.mockResolvedValue(asignacion);
    mockRepo.remove.mockResolvedValue(asignacion);
    await expect(service.remove(asignacion.id_usuario_rol)).resolves.toBeUndefined();
    expect(mockRepo.remove).toHaveBeenCalledWith(asignacion);
  });
});
