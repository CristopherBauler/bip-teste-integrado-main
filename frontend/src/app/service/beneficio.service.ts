import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Beneficio, BeneficioRequest, TransferRequest } from '../model/beneficio';

@Injectable({ providedIn: 'root' })
export class BeneficioService {
  private base = '/api/v1/beneficios';

  constructor(private http: HttpClient) {}

  list(): Observable<Beneficio[]> {
    return this.http.get<Beneficio[]>(this.base);
  }

  get(id: number): Observable<Beneficio> {
    return this.http.get<Beneficio>(`${this.base}/${id}`);
  }

  create(body: BeneficioRequest): Observable<Beneficio> {
    return this.http.post<Beneficio>(this.base, body);
  }

  update(id: number, body: BeneficioRequest): Observable<Beneficio> {
    return this.http.put<Beneficio>(`${this.base}/${id}`, body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  transfer(body: TransferRequest): Observable<void> {
    return this.http.post<void>(`${this.base}/transfer`, body);
  }
}
