import { getDb } from "../../config/database";
import { Libro, LibroFiltro } from "./libro.model";
import { Collection, Filter, ObjectId } from "mongodb";

export class LibroRepository {

    private collection(): Collection<Libro> {
        return getDb().collection<Libro>("libros");
    }

    async create(data: Omit<Libro, "_id">): Promise<Libro> {
        const result = await this.collection().insertOne(data as Libro);
        return { _id: result.insertedId, ...data };
    }

    async findAll(filtro: LibroFiltro = {}): Promise<Libro[]> {
        const query: Filter<Libro> = {};

        if (filtro.search) {
            const regex = new RegExp(filtro.search, "i");
            query.$or = [{ titulo: regex }, { autor: regex }];
        }

        if (filtro.genero) {
            query.genero = new RegExp(`^${filtro.genero}$`, "i");
        }

        if (filtro.disponible !== undefined) {
            query.disponible = filtro.disponible;
        }

        return this.collection().find(query).sort({ createdAt: -1 }).toArray();
    }

    async findById(id: ObjectId): Promise<Libro | null> {
        return this.collection().findOne({ _id: id });
    }

    async findByTituloYAutor(titulo: string, autor: string): Promise<Libro | null> {
        return this.collection().findOne({
            titulo: new RegExp(`^${titulo}$`, "i"),
            autor: new RegExp(`^${autor}$`, "i"),
        });
    }

    async update(id: ObjectId, changes: Partial<Libro>): Promise<Libro | null> {
        const result = await this.collection().findOneAndUpdate(
            { _id: id },
            { $set: changes },
            { returnDocument: "after" }
        );
        return result ?? null;
    }

    async delete(id: ObjectId): Promise<boolean> {
        const result = await this.collection().deleteOne({ _id: id });
        return result.deletedCount === 1;
    }
}