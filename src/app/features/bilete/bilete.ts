import { Component, inject } from '@angular/core';
import { FilmService } from '../../core/services/film-service';

@Component({
  imports: [],
  selector: 'app-bilete',
  styleUrl: './bilete.scss',
  templateUrl: './bilete.html',
})
export class Bilete {
  private readonly filmService = inject(FilmService);
  protected readonly preturi = this.filmService.preturi;

  constructor() {
    this.filmService.incarcaPreturi();
  }
}
