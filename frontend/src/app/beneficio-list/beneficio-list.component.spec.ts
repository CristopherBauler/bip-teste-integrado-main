import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { BeneficioListComponent } from './beneficio-list.component';
import { BeneficioService } from '../service/beneficio.service';
import { of } from 'rxjs';

describe('BeneficioListComponent', () => {
  let component: BeneficioListComponent;
  let fixture: ComponentFixture<BeneficioListComponent>;
  let service: jasmine.SpyObj<BeneficioService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('BeneficioService', ['list']);
    spy.list.and.returnValue(of([]));
    await TestBed.configureTestingModule({
      imports: [BeneficioListComponent, HttpClientTestingModule, RouterTestingModule],
      providers: [{ provide: BeneficioService, useValue: spy }]
    }).compileComponents();
    fixture = TestBed.createComponent(BeneficioListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads list on init', () => {
    expect(component.beneficios).toEqual([]);
    expect(component.loading).toBe(false);
  });
});
