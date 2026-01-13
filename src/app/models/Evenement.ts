export interface Evenement{
    id: number;
    titre: string;
    dateEvenement: Date;
    lieu: string;
    idOrganisateur: number;
    nomPrenomOrganisateur?: string;
}