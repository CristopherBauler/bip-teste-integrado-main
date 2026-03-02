import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BeneficioService } from '../service/beneficio.service';
import { Beneficio, TransferRequest } from '../model/beneficio';

@Component({
  selector: 'app-beneficio-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="card">
      <div class="card-header">
        <h1>Benefícios</h1>
        <a routerLink="/novo" class="btn btn-primary">Novo benefício</a>
      </div>
      @if (loading) {
        <p class="muted">Carregando...</p>
      } @else if (error) {
        <p class="error-msg">{{ error }}</p>
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Descrição</th>
                <th>Valor</th>
                <th>Ativo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (b of beneficios; track b.id) {
                <tr>
                  <td>{{ b.nome }}</td>
                  <td>{{ b.descricao || '—' }}</td>
                  <td>{{ b.valor | number:'1.2-2' }}</td>
                  <td>{{ b.ativo ? 'Sim' : 'Não' }}</td>
                  <td class="actions">
                    <button type="button" class="btn btn-small btn-secondary" (click)="openTransfer(b)">Transferir</button>
                    <a [routerLink]="['/editar', b.id]" class="btn btn-small btn-secondary">Editar</a>
                    <button type="button" class="btn btn-small btn-danger" (click)="confirmDelete(b)">Excluir</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (beneficios.length === 0) {
          <p class="muted">Nenhum benefício cadastrado.</p>
        }
      }
      @if (transferOpen) {
        <div class="modal-backdrop" (click)="closeTransfer()"></div>
        <div class="modal card">
          <h2>Transferir valor</h2>
          <p class="muted">De: {{ transferFrom?.nome }}</p>
          <form (ngSubmit)="submitTransfer()" class="transfer-form">
            <div class="form-group">
              <label>Para</label>
              @if (destinationOptions.length === 0) {
                <p class="muted">Nenhum outro benefício para transferir.</p>
              } @else {
                <select [(ngModel)]="transferToId" name="toId" required class="form-select">
                  <option [ngValue]="null" disabled>Selecione o benefício de destino</option>
                  @for (b of destinationOptions; track b.id) {
                    <option [ngValue]="b.id">{{ b.nome }} — {{ b.valor | number:'1.2-2' }}</option>
                  }
                </select>
              }
            </div>
            <div class="form-group">
              <label>Valor</label>
              <input type="number" [(ngModel)]="transferAmount" name="amount" step="0.01" min="0.01" required />
            </div>
            @if (transferError) { <p class="error-msg">{{ transferError }}</p> }
            <div class="modal-actions">
              <button type="submit" class="btn btn-primary" [disabled]="transferSaving || destinationOptions.length === 0">Transferir</button>
              <button type="button" class="btn btn-secondary" (click)="closeTransfer()">Cancelar</button>
            </div>
          </form>
        </div>
      }
      @if (deleteTarget) {
        <div class="modal-backdrop" (click)="cancelDelete()"></div>
        <div class="modal card">
          <h2>Excluir benefício</h2>
          <p>Deseja excluir "{{ deleteTarget.nome }}"?</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-danger" (click)="doDelete()" [disabled]="deleteSaving">Excluir</button>
            <button type="button" class="btn btn-secondary" (click)="cancelDelete()">Cancelar</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.75rem; }
    .card-header h1 { margin: 0; font-size: 1.5rem; }
    .actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .btn-small { padding: 0.35rem 0.65rem; font-size: 0.8125rem; }
    .muted { color: var(--muted); margin: 0.5rem 0; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 100; }
    .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 101; min-width: 320px; max-width: 90vw; }
    .modal h2 { margin: 0 0 1rem 0; font-size: 1.25rem; }
    .transfer-form { margin-top: 0.5rem; }
    .form-select { width: 100%; padding: 0.5rem 0.75rem; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; color: inherit; cursor: pointer; }
    .modal-actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
  `]
})
export class BeneficioListComponent implements OnInit {
  beneficios: Beneficio[] = [];
  loading = true;
  error = '';
  transferOpen = false;
  transferFrom: Beneficio | null = null;
  transferToId: number | null = null;
  transferAmount: number | null = null;
  transferError = '';
  transferSaving = false;
  deleteTarget: Beneficio | null = null;
  deleteSaving = false;

  constructor(private service: BeneficioService) {}

  get destinationOptions(): Beneficio[] {
    if (!this.transferFrom) return [];
    return this.beneficios.filter(b => b.id !== this.transferFrom!.id);
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.service.list().subscribe({
      next: list => { this.beneficios = list; this.loading = false; },
      error: err => { this.error = err?.error?.message || 'Erro ao carregar'; this.loading = false; }
    });
  }

  openTransfer(from: Beneficio): void {
    this.transferFrom = from;
    this.transferToId = null;
    this.transferAmount = null;
    this.transferError = '';
    this.transferOpen = true;
  }

  closeTransfer(): void {
    this.transferOpen = false;
    this.transferFrom = null;
  }

  submitTransfer(): void {
    if (!this.transferFrom || this.transferToId == null || this.transferAmount == null || this.transferAmount <= 0) return;
    if (this.transferToId === this.transferFrom.id) {
      this.transferError = 'Origem e destino devem ser diferentes';
      return;
    }
    this.transferSaving = true;
    this.transferError = '';
    const req: TransferRequest = { fromId: this.transferFrom.id, toId: this.transferToId, amount: this.transferAmount };
    this.service.transfer(req).subscribe({
      next: () => { this.closeTransfer(); this.load(); this.transferSaving = false; },
      error: err => { this.transferError = err?.error?.message || 'Erro na transferência'; this.transferSaving = false; }
    });
  }

  confirmDelete(b: Beneficio): void {
    this.deleteTarget = b;
  }

  cancelDelete(): void {
    this.deleteTarget = null;
  }

  doDelete(): void {
    if (!this.deleteTarget) return;
    this.deleteSaving = true;
    this.service.delete(this.deleteTarget.id).subscribe({
      next: () => { this.deleteTarget = null; this.load(); this.deleteSaving = false; },
      error: () => { this.deleteSaving = false; }
    });
  }
}
