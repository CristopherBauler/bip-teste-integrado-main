import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BeneficioService } from '../service/beneficio.service';

@Component({
  selector: 'app-beneficio-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="card">
      <h1>{{ isEdit ? 'Editar benefício' : 'Novo benefício' }}</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="form-group">
          <label>Nome</label>
          <input formControlName="nome" type="text" placeholder="Nome" />
          @if (form.get('nome')?.invalid && form.get('nome')?.touched) {
            <span class="error-msg">Nome obrigatório</span>
          }
        </div>
        <div class="form-group">
          <label>Descrição</label>
          <input formControlName="descricao" type="text" placeholder="Descrição" />
        </div>
        <div class="form-group">
          <label>Valor</label>
          <input formControlName="valor" type="number" step="0.01" placeholder="0.00" />
          @if (form.get('valor')?.invalid && form.get('valor')?.touched) {
            <span class="error-msg">Valor obrigatório e maior que zero</span>
          }
        </div>
        <div class="form-group">
          <label>
            <input formControlName="ativo" type="checkbox" /> Ativo
          </label>
        </div>
        @if (error) { <p class="error-msg">{{ error }}</p> }
        <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
          <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving">{{ isEdit ? 'Salvar' : 'Criar' }}</button>
          <a routerLink="/" class="btn btn-secondary">Cancelar</a>
        </div>
      </form>
    </div>
  `,
  styles: [`
    h1 { margin: 0 0 1rem 0; font-size: 1.5rem; }
  `]
})
export class BeneficioFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  id?: number;
  saving = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private service: BeneficioService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.maxLength(100)]],
      descricao: ['', Validators.maxLength(255)],
      valor: [null, [Validators.required, Validators.min(0.01)]],
      ativo: [true]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = +idParam;
      this.service.get(this.id).subscribe({
        next: b => this.form.patchValue({ nome: b.nome, descricao: b.descricao || '', valor: b.valor, ativo: b.ativo }),
        error: () => this.router.navigate(['/'])
      });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.error = '';
    const value = this.form.value;
    const body = { nome: value.nome, descricao: value.descricao || undefined, valor: value.valor, ativo: value.ativo };
    const req = this.isEdit && this.id
      ? this.service.update(this.id, body)
      : this.service.create(body);
    req.subscribe({
      next: () => this.router.navigate(['/']),
      error: err => {
        this.error = err?.error?.message || 'Erro ao salvar';
        this.saving = false;
      }
    });
  }
}
