import { randomUUID } from 'node:crypto';
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { Persona } from './entities/persona.entity';
import { PersonaService } from './persona.service';

describe('PersonaService (integracion PostgreSQL)', () => {
  let moduleRef: TestingModule;
  let service: PersonaService;
  let personaRepository: Repository<Persona>;

  beforeAll(async () => {
    const password = process.env.DB_TEST_PASSWORD;
    if (!password) {
      throw new Error(
        'Configura DB_TEST_PASSWORD para conectar con la base PostgreSQL de pruebas.',
      );
    }

    moduleRef = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: process.env.DB_TEST_HOST ?? '127.0.0.1',
          port: Number(process.env.DB_TEST_PORT ?? 5435),
          username: 'biblioteca_test',
          password,
          database: 'biblioteca_test_db',
          entities: [Persona],
          synchronize: false,
        }),
        TypeOrmModule.forFeature([Persona]),
      ],
      providers: [PersonaService],
    }).compile();

    service = moduleRef.get(PersonaService);
    personaRepository = moduleRef.get<Repository<Persona>>(
      getRepositoryToken(Persona),
    );
  }, 20000);

  afterAll(async () => {
    await moduleRef?.close();
  });

  it('persiste, consulta, actualiza y elimina una persona en PostgreSQL', async () => {
    const identificacion = `CI-${randomUUID().replaceAll('-', '').slice(0, 17)}`;
    const personaDto: CreatePersonaDto = {
      nombres: 'Prueba',
      apellidos: 'Integracion',
      identificacion,
      correo: `ci-${randomUUID()}@example.com`,
      telefono: '0991234567',
      estado: true,
    };

    try {
      const creada = await service.create(personaDto);
      expect(creada.id_persona).toBeTruthy();
      expect(creada.identificacion).toBe(identificacion);

      const consultada = await service.findOne(creada.id_persona);
      expect(consultada.correo).toBe(personaDto.correo);

      const actualizada = await service.update(creada.id_persona, {
        telefono: '0987654321',
      });
      expect(actualizada.telefono).toBe('0987654321');

      await service.remove(creada.id_persona);
      await expect(service.findOne(creada.id_persona)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    } finally {
      await personaRepository.delete({ identificacion });
    }
  }, 20000);
});
