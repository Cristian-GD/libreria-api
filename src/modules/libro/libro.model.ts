import { ObjectId } from "mongodb";

export interface Libro {
    _id?: ObjectId;
    titulo: string;
    autor: string;
    genero: string;
    anioPublicacion: number;
    paginas: number;
    disponible: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface LibroDTO {
    titulo?: string;
    autor?: string;
    genero?: string;
    anioPublicacion?: number;
    paginas?: number;
    disponible?: boolean;
}

export interface LibroFiltro {
    search?: string;
    genero?: string;
    disponible?: boolean;
}