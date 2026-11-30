import { ObjectId } from "mongodb";
import { Libro, LibroDTO, LibroFiltro } from "./libro.model";
import { LibroRepository } from "./libro.repository";
import { BadRequestError, NotFoundError } from "../../shared/errors/AppError";

export class LibroService {

    private readonly libroRepository = new LibroRepository();

    async create(data: LibroDTO): Promise<Libro> {
        const titulo = this.requireString(data?.titulo, "titulo");
        const autor = this.requireString(data?.autor, "autor");
        const genero = this.requireString(data?.genero, "genero");
        const anioPublicacion = this.requireYear(data?.anioPublicacion, "anioPublicacion");
        const paginas = this.requireNumber(data?.paginas, "paginas");
        const disponible = data?.disponible !== undefined
            ? this.requireBoolean(data.disponible, "disponible")
            : true;

        // funcion que valida que el libro no tenga el mismo libro del mismo autor
        const duplicado = await this.libroRepository.findByTituloYAutor(titulo, autor);
        if (duplicado) {
            throw new BadRequestError(`El libro '${titulo}' de ${autor} ya está registrado`);
        }

        const now = new Date();
        return this.libroRepository.create({
            titulo,
            autor,
            genero,
            anioPublicacion,
            paginas,
            disponible,
            createdAt: now,
            updatedAt: now,
        });
    }

    async findAll(filtro: LibroFiltro): Promise<Libro[]> {
        return this.libroRepository.findAll(filtro);
    }

    async findById(id: string): Promise<Libro> {
        const libro = await this.libroRepository.findById(this.toObjectId(id));
        if (!libro) {
            throw new NotFoundError("Libro no encontrado");
        }
        return libro;
    }

    async update(id: string, data: LibroDTO): Promise<Libro> {
        const objectId = this.toObjectId(id);
        const changes: Partial<Libro> = {};

        if (data.titulo !== undefined) changes.titulo = this.requireString(data.titulo, "titulo");
        if (data.autor !== undefined) changes.autor = this.requireString(data.autor, "autor");
        if (data.genero !== undefined) changes.genero = this.requireString(data.genero, "genero");
        if (data.anioPublicacion !== undefined) changes.anioPublicacion = this.requireYear(data.anioPublicacion, "anioPublicacion");
        if (data.paginas !== undefined) changes.paginas = this.requireNumber(data.paginas, "paginas");
        if (data.disponible !== undefined) changes.disponible = this.requireBoolean(data.disponible, "disponible");

        if (Object.keys(changes).length === 0) {
            throw new BadRequestError("No se enviaron campos para actualizar");
        }
        changes.updatedAt = new Date();

        const updated = await this.libroRepository.update(objectId, changes);
        if (!updated) {
            throw new NotFoundError("Libro no encontrado");
        }
        return updated;
    }

    async cambiarDisponibilidad(id: string, disponible: unknown): Promise<Libro> {
        const objectId = this.toObjectId(id);
        const estado = this.requireBoolean(disponible, "disponible");

        const updated = await this.libroRepository.update(objectId, {
            disponible: estado,
            updatedAt: new Date(),
        });

        if (!updated) {
            throw new NotFoundError("Libro no encontrado");
        }
        return updated;
    }

    async delete(id: string): Promise<void> {
        const deleted = await this.libroRepository.delete(this.toObjectId(id));
        if (!deleted) {
            throw new NotFoundError("Libro no encontrado");
        }
    }

    private requireString(value: unknown, field: string): string {
        if (typeof value !== "string" || value.trim() === "") {
            throw new BadRequestError(`El campo '${field}' es obligatorio y debe ser un texto no vacío`);
        }
        return value.trim();
    }

    private requireNumber(value: unknown, field: string): number {
        if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
            throw new BadRequestError(`El campo '${field}' es obligatorio y debe ser un número entero mayor a cero`);
        }
        return value;
    }

    private requireYear(value: unknown, field: string): number {
        const anioActual = new Date().getFullYear();
        if (typeof value !== "number" || !Number.isInteger(value) || value < 1450 || value > anioActual) {
            throw new BadRequestError(`El campo '${field}' debe ser un año válido entre 1450 y ${anioActual}`);
        }
        return value;
    }

    private requireBoolean(value: unknown, field: string): boolean {
        if (typeof value !== "boolean") {
            throw new BadRequestError(`El campo '${field}' debe ser verdadero o falso (true/false)`);
        }
        return value;
    }

    private toObjectId(id: string): ObjectId {
        if (!ObjectId.isValid(id)) {
            throw new BadRequestError(`Identificador inválido: ${id}`);
        }
        return new ObjectId(id);
    }
}
