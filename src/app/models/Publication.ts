export interface Publication {
  id: number;
  type: string;
  titre: string;
  lien: string;
  dateApparition: Date;
  sourcePdf: string;
  idAuteur: number;
  nomPrenomAuteur?: string;
}