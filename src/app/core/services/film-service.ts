import { HttpClient } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { Film, PretBilet, Rezervare } from '../models/film';

@Service()
export class FilmService {
  private readonly http = inject(HttpClient);

  private readonly _filme = signal<Film[]>([]);
  private readonly _rezervari = signal<Rezervare[]>([]);
  private readonly _preturi = signal<PretBilet[]>([]);

  readonly filme = this._filme.asReadonly();
  readonly rezervari = this._rezervari.asReadonly();
  readonly preturi = this._preturi.asReadonly();

  incarcaFilme(): void {
    this.http.get<Film[]>(`${API_URL}/filme`).subscribe({
      next: lista => this._filme.set(lista),
      error: () => this._filme.set([]),
    });
  }

  incarcaPreturi(): void {
    this.http.get<PretBilet[]>(`${API_URL}/preturi`).subscribe({
      next: lista => this._preturi.set(lista),
      error: () => this._preturi.set([]),
    });
  }

  incarcaRezervari(): void {
    this.http.get<Rezervare[]>(`${API_URL}/rezervari`).subscribe({
      next: lista => this._rezervari.set(lista),
      error: () => this._rezervari.set([]),
    });
  }

  adauga(nume: string, filmId: number, bilete: number): Observable<Rezervare> {
    return this.http
      .post<Rezervare>(`${API_URL}/rezervari`, { nume, filmId, bilete })
      .pipe(tap(noua => this._rezervari.update(lista => [...lista, noua])));
  }

  anuleaza(id: number): Observable<void> {
    return this.http
      .delete<void>(`${API_URL}/rezervari/${id}`)
      .pipe(tap(() => this._rezervari.update(lista => lista.filter(r => r.id !== id))));
  }
}
