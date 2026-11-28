export interface Film {
  id: number;
  titlu: string;
  ora: string;
  durata: number;
}

export interface Rezervare {
  id: number;
  nume: string;
  titlu: string;
  ora: string;
  bilete: number;
}

export interface PretBilet {
  tip: string;
  pret: number;
}
