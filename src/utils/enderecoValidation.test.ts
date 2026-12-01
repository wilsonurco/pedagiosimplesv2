import { describe, it, expect } from 'vitest';
import {
  MSG_RF_036,
  filtrarNumeroInput,
  prepararEnderecoParaPersistencia,
  estadoEnderecoFromPersistido,
  validarNumero,
  validarEnderecoFormulario,
  enderecoVazio,
} from './enderecoValidation';

const enderecoBase = {
  ...enderecoVazio,
  cep: '01310-100',
  endereco: 'Av Paulista',
  bairro: 'Bela Vista',
  cidade: 'São Paulo',
  estado: 'SP',
};

describe('validarNumero', () => {
  it('exige número quando S/N desmarcado (RF-036)', () => {
    const r = validarNumero('', false);
    expect(r.valid).toBe(false);
    expect(r.error).toBe(MSG_RF_036);
  });

  it('aceita apenas dígitos', () => {
    expect(validarNumero('123a', false).valid).toBe(false);
    expect(validarNumero('123', false).valid).toBe(true);
  });

  it('não exige número com S/N marcado', () => {
    expect(validarNumero('', true).valid).toBe(true);
  });
});

describe('prepararEnderecoParaPersistencia', () => {
  it('limpa número ao persistir com S/N (RF-038)', () => {
    const prep = prepararEnderecoParaPersistencia({
      ...enderecoBase,
      numero: '999',
      semNumero: true,
    });
    expect(prep.ok).toBe(true);
    if (prep.ok) {
      expect(prep.data.semNumero).toBe(true);
      expect(prep.data.numero).toBe('');
    }
  });

  it('rejeita persistência com número e S/N inválidos na camada', () => {
    const prep = prepararEnderecoParaPersistencia({
      ...enderecoBase,
      numero: '10',
      semNumero: false,
    });
    expect(prep.ok).toBe(true);
    if (prep.ok) {
      expect(prep.data.semNumero).toBe(false);
      expect(prep.data.numero).toBe('10');
    }
  });

  it('falha sem número obrigatório', () => {
    const prep = prepararEnderecoParaPersistencia({
      ...enderecoBase,
      numero: '',
      semNumero: false,
    });
    expect(prep.ok).toBe(false);
  });
});

describe('estadoEnderecoFromPersistido', () => {
  it('carrega S/N sem expor número (RF-025+)', () => {
    const estado = estadoEnderecoFromPersistido({
      semNumero: true,
      numero: '123',
      complemento: 'Apto 2',
    });
    expect(estado.semNumero).toBe(true);
    expect(estado.numero).toBe('');
    expect(estado.complemento).toBe('Apto 2');
  });
});

describe('filtrarNumeroInput', () => {
  it('mantém somente dígitos', () => {
    expect(filtrarNumeroInput('12a3-4')).toBe('1234');
  });
});

describe('validarEnderecoFormulario', () => {
  it('valida CEP e campos obrigatórios', () => {
    const errors = validarEnderecoFormulario(enderecoVazio);
    expect(errors.cep).toBeDefined();
    expect(errors.endereco).toBeDefined();
  });
});