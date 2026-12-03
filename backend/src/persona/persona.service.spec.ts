import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PersonaService } from './persona.service';
import { Persona } from './entities/persona.entity';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';

describe('PersonaService', () => {
  let service: PersonaService;
  let personaEjemplo: Persona;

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

    personaEjemplo = {
      id_persona: '550e8400-e29b-41d4-a716-446655440000',
      nombres: 'Ana',
      apellidos: 'Perez',
      identificacion: '1720856433',
      correo: 'ana.prueba@example.com',
      telefono: '0991234567',
      estado: true,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        {
          provide: getRepositoryToken(Persona),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  // ==================== CREATE ====================

  it('C01: crea y guarda una persona correctamente', async () => {
    // ARRANGE
    const dto: CreatePersonaDto = {
      nombres: 'Ana',
      apellidos: 'Perez',
      identificacion: '1720856433',
      correo: 'ana.prueba@example.com',
      telefono: '0991234567',
      estado: true,
    };
    mockRepo.create.mockReturnValue(personaEjemplo);
    mockRepo.save.mockResolvedValue(personaEjemplo);

    // ACT
    const resultado = await service.create(dto);

    // ASSERT
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
    expect(mockRepo.save).toHaveBeenCalledWith(personaEjemplo);
    expect(resultado).toEqual(personaEjemplo);
  });

  it('C02: rechaza la creación si ocurre un error al guardar en repositorio', async () => {
    // ARRANGE
    const dto: CreatePersonaDto = {
      nombres: 'Ana',
      apellidos: 'Perez',
      identificacion: '1720856433',
      correo: 'ana.prueba@example.com',
      telefono: '0991234567',
      estado: true,
    };
    mockRepo.create.mockReturnValue(personaEjemplo);
    mockRepo.save.mockRejectedValue(
      new Error('Error de restricción única en identificacion'),
    );

    // ACT & ASSERT
    await expect(service.create(dto)).rejects.toThrow(
      'Error de restricción única en identificacion',
    );
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
    expect(mockRepo.save).toHaveBeenCalledWith(personaEjemplo);
  });

  // ==================== FIND ALL ====================

  it('C03: retorna el listado de personas registradas', async () => {
    // ARRANGE
    const listaPersonas: Persona[] = [personaEjemplo];
    mockRepo.find.mockResolvedValue(listaPersonas);

    // ACT
    const resultado = await service.findAll();

    // ASSERT
    expect(mockRepo.find).toHaveBeenCalledTimes(1);
    expect(resultado).toEqual(listaPersonas);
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

  it('C05: retorna una persona cuando el id_persona existe', async () => {
    // ARRANGE
    const id = '550e8400-e29b-41d4-a716-446655440000';
    mockRepo.findOne.mockResolvedValue(personaEjemplo);

    // ACT
    const resultado = await service.findOne(id);

    // ASSERT
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_persona: id },
    });
    expect(resultado).toEqual(personaEjemplo);
  });

  it('C06: rechaza con NotFoundException un ID que no existe', async () => {
    // ARRANGE
    const idInexistente = '550e8400-e29b-41d4-a716-446655440099';
    mockRepo.findOne.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.findOne(idInexistente)).rejects.toThrow(
      NotFoundException,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_persona: idInexistente },
    });
  });

  // ==================== UPDATE ====================

  it('C07: actualiza los datos de una persona existente', async () => {
    // ARRANGE
    const id = '550e8400-e29b-41d4-a716-446655440000';
    const updateDto: UpdatePersonaDto = { telefono: '0989898980' };
    const personaActualizada: Persona = {
      ...personaEjemplo,
      telefono: '0989898980',
    };
    mockRepo.findOne.mockResolvedValue(personaEjemplo);
    mockRepo.merge.mockImplementation((ent: Persona, dto: UpdatePersonaDto) =>
      Object.assign(ent, dto),
    );
    mockRepo.save.mockResolvedValue(personaActualizada);

    // ACT
    const resultado = await service.update(id, updateDto);

    // ASSERT
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_persona: id },
    });
    expect(mockRepo.merge).toHaveBeenCalledWith(personaEjemplo, updateDto);
    expect(mockRepo.save).toHaveBeenCalledWith(personaActualizada);
    expect(resultado.telefono).toBe('0989898980');
  });

  it('C08: rechaza con NotFoundException al actualizar un ID inexistente', async () => {
    // ARRANGE
    const idInexistente = '550e8400-e29b-41d4-a716-446655440099';
    const updateDto: UpdatePersonaDto = { telefono: '0989898980' };
    mockRepo.findOne.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.update(idInexistente, updateDto)).rejects.toThrow(
      NotFoundException,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_persona: idInexistente },
    });
    expect(mockRepo.merge).not.toHaveBeenCalled();
    expect(mockRepo.save).not.toHaveBeenCalled();
  });

  // ==================== REMOVE ====================

  it('C09: elimina una persona existente correctamente', async () => {
    // ARRANGE
    const id = '550e8400-e29b-41d4-a716-446655440000';
    mockRepo.findOne.mockResolvedValue(personaEjemplo);
    mockRepo.remove.mockResolvedValue(personaEjemplo);

    // ACT
    const resultado = await service.remove(id);

    // ASSERT
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_persona: id },
    });
    expect(mockRepo.remove).toHaveBeenCalledWith(personaEjemplo);
    expect(resultado).toBeUndefined();
  });

  it('C10: rechaza con NotFoundException al eliminar un ID inexistente', async () => {
    // ARRANGE
    const idInexistente = '550e8400-e29b-41d4-a716-446655440099';
    mockRepo.findOne.mockResolvedValue(null);

    // ACT & ASSERT
    await expect(service.remove(idInexistente)).rejects.toThrow(
      NotFoundException,
    );
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { id_persona: idInexistente },
    });
    expect(mockRepo.remove).not.toHaveBeenCalled();
  });
});