import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RolService } from './rol.service';
import { Rol } from './entities/rol.entity';
import { CreateRolDto } from './dto/create-rol.dto';
import { UpdateRolDto } from './dto/update-rol.dto';

describe('RolService', () => {
  let service: RolService;
  let rolEjemplo: Rol;

  const mockRepo = {
    create: jest.fn<(...args: any[]) => any>(),
    merge: jest.fn<(...args: any[]) => any>(),
    save: jest.fn<(...args: any[]) => Promise<any>>(),
    find: jest.fn<(...args: any[]) => Promise<any>>(),
    findOne: jest.fn<(...args: any[]) => Promise<any>>(),
    remove: jest.fn<(...args: any[]) => Promise<any>>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    rolEjemplo = {
      id_rol: '660e8400-e29b-41d4-a716-446655440000',
      nombre: 'Administrador',
      descripcion: 'Acceso total al sistema',
      estado: true,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        {
          provide: getRepositoryToken(Rol),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  // ==================== CREATE ====================

  it('C01: crea y guarda un rol correctamente', async () => {
    // ARRANGE
    const dto: CreateRolDto = {
      nombre: 'Administrador',
      descripcion: 'Acceso total al sistema',
      estado: true,
    };
    mockRepo.create.mockReturnValue(rolEjemplo);
    mockRepo.save.mockResolvedValue(rolEjemplo);

    // ACT
    const resultado = await service.create(dto);

    // ASSERT
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
    expect(mockRepo.save).toHaveBeenCalledWith(rolEjemplo);
    expect(resultado).toEqual(rolEjemplo);
  });

  it('C02: rechaza la creación si ocurre un error al guardar en repositorio', async () => {
    // ARRANGE
    const dto: CreateRolDto = {
      nombre: 'Administrador',
      descripcion: 'Acceso total al sistema',
      estado: true,
    };
    mockRepo.create.mockReturnValue(rolEjemplo);
    mockRepo.save.mockRejectedValue(
      new Error('Error de restricción única en nombre'),
    );

    // ACT & ASSERT
    await expect(service.create(dto)).rejects.toThrow(
      'Error de restricción única en nombre',
    );
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
    expect(mockRepo.save).toHaveBeenCalledWith(rolEjemplo);
  });

  // ==================== FIND ALL ====================

  it('C03: retorna el listado de roles registrados', async () => {
    // ARRANGE
    const listaRoles: Rol[] = [rolEjemplo];
    mockRepo.find.mockResolvedValue(listaRoles);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(mockRepo.find).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual(listaRoles);
  });

  it('C04: propaga error cuando falla la consulta findAll', async () => {
    // ARRANGE
    mockRepo.find.mockRejectedValue(
      new Error('Fallo de lectura en repositorio'),
    );

    // ACT & ASSERT
    await expect(service.findAll()).rejects.toThrow(
      'Fallo de lectura en repositorio',
    );
    expect(mockRepo.find).toHaveBeenCalledTimes(1);
  });

  // ==================== FIND ONE ====================

  it('C05: retorna un rol cuando el id_rol existe', async () => {
    // ARRANGE
    const id = '660e8400-e29b-41d4-a716-446655440000';
    mockRepo.findOne.mockResolvedValue(rolEjemplo);

    // ACT
    const resultado = await service.findOne(id);

    // ASSERT
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_rol: id },
    });
    expect(resultado).toEqual(rolEjemplo);
  });

  it('C06: rechaza con NotFoundException un ID que no existe', async () => {
    // ARRANGE
    const idInexistente = '660e8400-e29b-41d4-a716-446655440099';
    mockRepo.findOne.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.findOne(idInexistente)).rejects.toThrow(
      NotFoundException,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_rol: idInexistente },
    });
  });

  // ==================== UPDATE ====================

  it('C07: actualiza los datos de un rol existente', async () => {
    // ARRANGE
    const id = '660e8400-e29b-41d4-a716-446655440000';
    const updateDto: UpdateRolDto = { descripcion: 'Administrador actualizado' };
    const rolActualizado = Object.assign(new Rol(), rolEjemplo, updateDto);
    mockRepo.findOne.mockResolvedValue(rolEjemplo);
    mockRepo.merge.mockImplementation((ent: Rol, dto: UpdateRolDto) =>
      Object.assign(ent, dto),
    );
    mockRepo.save.mockResolvedValue(rolActualizado);

    // ACT
    const resultado = await service.update(id, updateDto);

    // ASSERT
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_rol: id },
    });
    expect(mockRepo.merge).toHaveBeenCalledWith(rolEjemplo, updateDto);
    expect(mockRepo.save).toHaveBeenCalledWith(rolActualizado);
    expect(resultado.descripcion).toBe('Administrador actualizado');
  });

  it('C08: rechaza con NotFoundException al actualizar un ID inexistente', async () => {
    // ARRANGE
    const idInexistente = '660e8400-e29b-41d4-a716-446655440099';
    const updateDto: UpdateRolDto = { descripcion: 'Administrador actualizado' };
    mockRepo.findOne.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.update(idInexistente, updateDto)).rejects.toThrow(
      NotFoundException,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_rol: idInexistente },
    });
    expect(mockRepo.merge).not.toHaveBeenCalled();
    expect(mockRepo.save).not.toHaveBeenCalled();
  });

  // ==================== REMOVE ====================

  it('C09: elimina un rol existente correctamente', async () => {
    // ARRANGE
    const id = '660e8400-e29b-41d4-a716-446655440000';
    mockRepo.findOne.mockResolvedValue(rolEjemplo);
    mockRepo.remove.mockResolvedValue(rolEjemplo);

    // ACT
    const resultado = await service.remove(id);

    // ASSERT
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_rol: id },
    });
    expect(mockRepo.remove).toHaveBeenCalledWith(rolEjemplo);
    expect(resultado).toBeUndefined();
  });

  it('C10: rechaza con NotFoundException al eliminar un ID inexistente', async () => {
    // ARRANGE
    const idInexistente = '660e8400-e29b-41d4-a716-446655440099';
    mockRepo.findOne.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.remove(idInexistente)).rejects.toThrow(
      NotFoundException,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_rol: idInexistente },
    });
    expect(mockRepo.remove).not.toHaveBeenCalled();
  });
});
