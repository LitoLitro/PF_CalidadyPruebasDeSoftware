jest.mock('../control/AmbienteService', () => ({
  crear: jest.fn(),
  listar: jest.fn(),
  obtener: jest.fn(),
  actualizar: jest.fn(),
  eliminar: jest.fn(),
}));

const express = require('express');
const request = require('supertest');
const adminRoutes = require('../boundary/adminRoutes');
const AmbienteService = require('../control/AmbienteService');
const ErrorNegocio = require('../control/ErrorNegocio');

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.session = { usuario: { rolId: 4 } };
  next();
});
app.use(adminRoutes);

const ruta = '/api/admin/ambientes';
const ambiente = { id: 20, codigo: 'B104', nombre: 'Salón 04' };
const datos = { codigo: ambiente.codigo, nombre: ambiente.nombre };

beforeEach(() => jest.resetAllMocks());

describe('CRUD administrativo de ambientes', () => {
  test('crea un ambiente y devuelve sus datos con HTTP 201', async () => {
    AmbienteService.crear.mockResolvedValueOnce(ambiente);
    await request(app).post(ruta).send(datos).expect(201, ambiente);
    expect(AmbienteService.crear).toHaveBeenCalledWith(datos);
  });

  test('lista los ambientes con HTTP 200', async () => {
    AmbienteService.listar.mockResolvedValueOnce([ambiente]);
    await request(app).get(ruta).expect(200, [ambiente]);
    expect(AmbienteService.listar).toHaveBeenCalledTimes(1);
  });

  test('consulta un ambiente por identificador con HTTP 200', async () => {
    AmbienteService.obtener.mockResolvedValueOnce(ambiente);
    await request(app).get(`${ruta}/20`).expect(200, ambiente);
    expect(AmbienteService.obtener).toHaveBeenCalledWith('20');
  });

  test('actualiza el ambiente indicado y devuelve los datos modificados', async () => {
    const cambios = { ...datos, nombre: 'Laboratorio 04' };
    const actualizado = { id: 20, ...cambios };
    AmbienteService.actualizar.mockResolvedValueOnce(actualizado);
    await request(app).put(`${ruta}/20`).send(cambios).expect(200, actualizado);
    expect(AmbienteService.actualizar).toHaveBeenCalledWith('20', cambios);
  });

  test('elimina el ambiente indicado con HTTP 200', async () => {
    AmbienteService.eliminar.mockResolvedValueOnce(ambiente);
    await request(app).delete(`${ruta}/20`).expect(200, ambiente);
    expect(AmbienteService.eliminar).toHaveBeenCalledWith('20');
  });

  test('responde HTTP 404 al consultar un ambiente inexistente', async () => {
    const codigo = 'AMBIENTE_NO_ENCONTRADO';
    AmbienteService.obtener.mockRejectedValueOnce(new ErrorNegocio(404, codigo, 'El ambiente no existe.'));
    const respuesta = await request(app).get(`${ruta}/999`).expect(404);
    expect(respuesta.body).toMatchObject({ correcto: false, error: codigo });
  });
});
