import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FilmService } from '../../core/services/film-service';

@Component({
  imports: [],
  selector: 'app-rezervare',
  styleUrl: './rezervare.scss',
  templateUrl: './rezervare.html',
})
export class Rezervare {
  private readonly filmService = inject(FilmService);

  protected readonly filme = this.filmService.filme;
  protected readonly rezervari = this.filmService.rezervari;

  protected readonly nume = signal('');
  protected readonly filmId = signal(0); // 0 = nimic ales încă -> se folosește primul film din listă
  protected readonly bilete = signal(1);
  protected readonly mesaj = signal('');
  protected readonly eroare = signal('');
  protected readonly seTrimite = signal(false);

  constructor() {
    this.filmService.incarcaFilme();
    this.filmService.incarcaRezervari();
  }

  setNume(e: Event): void {
    this.nume.set((e.target as HTMLInputElement).value);
  }

  setFilm(e: Event): void {
    this.filmId.set(Number((e.target as HTMLSelectElement).value));
  }

  setBilete(e: Event): void {
    const valoare = Number((e.target as HTMLInputElement).value);
    this.bilete.set(Math.min(10, Math.max(1, valoare || 1)));
  }

  trimite(): void {
    this.mesaj.set('');
    this.eroare.set('');

    const nume = this.nume().trim();
    if (nume.length < 2) {
      this.eroare.set('Scrie numele tău (minimum 2 litere).');
      return;
    }

    const id = this.filmId() || this.filme()[0]?.id;
    const film = this.filme().find(f => f.id === id);
    if (!film) {
      this.eroare.set('Alege un film.');
      return;
    }

    this.seTrimite.set(true);
    this.filmService.adauga(nume, film.id, this.bilete()).subscribe({
      next: rez => {
        this.mesaj.set(`Mulțumim, ${rez.nume}! Ai rezervat ${rez.bilete} bilet(e) la „${rez.titlu}", ora ${rez.ora}.`);
        this.nume.set('');
        this.bilete.set(1);
        this.seTrimite.set(false);
      },
      error: (e: HttpErrorResponse) => {
        const detalii: string[] | undefined = e.error?.detalii;
        this.eroare.set(
          detalii?.join(' ') ?? e.error?.eroare ?? 'Serverul nu răspunde. Încearcă din nou mai târziu.',
        );
        this.seTrimite.set(false);
      },
    });
  }

  anuleaza(id: number): void {
    this.filmService.anuleaza(id).subscribe({
      error: () => this.eroare.set('Rezervarea nu a putut fi anulată. Încearcă din nou.'),
    });
  }
}
