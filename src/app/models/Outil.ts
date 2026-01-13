export interface Outil {
  id: number;
  titre: string;
  dateCreation: Date;
  source: string;
  idCreateur: number;
  nomPrenomCreateur?: string;
}