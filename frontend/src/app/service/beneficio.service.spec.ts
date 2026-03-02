import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BeneficioService } from './beneficio.service';
import { Beneficio } from '../model/beneficio';

describe('BeneficioService', () => {
  let service: BeneficioService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(BeneficioService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('list returns beneficios', () => {
    const list: Beneficio[] = [{ id: 1, nome: 'A', valor: 100, ativo: true }];
    service.list().subscribe(data => expect(data).toEqual(list));
    const req = http.expectOne('/api/v1/beneficios');
    expect(req.request.method).toBe('GET');
    req.flush(list);
  });

  it('create posts body', () => {
    const created: Beneficio = { id: 1, nome: 'X', valor: 50, ativo: true };
    service.create({ nome: 'X', valor: 50 }).subscribe(data => expect(data).toEqual(created));
    const req = http.expectOne('/api/v1/beneficios');
    expect(req.request.method).toBe('POST');
    req.flush(created);
  });
});
