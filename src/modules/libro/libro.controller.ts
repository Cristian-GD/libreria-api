import { Request, Response } from "express";
import { LibroService } from "./libro.service";
import { LibroFiltro } from "./libro.model";

export class LibroController {

    private readonly libroService = new LibroService();

    create = async (req: Request, res: Response): Promise<void> => {
        const libro = await this.libroService.create(req.body);
        res.status(201).json(libro);
    };

    findAll = async (req: Request, res: Response): Promise<void> => {
        const filtro: LibroFiltro = {};

        if (typeof req.query.search === "string") filtro.search = req.query.search;
        if (typeof req.query.genero === "string") filtro.genero = req.query.genero;
        if (req.query.disponible === "true") filtro.disponible = true;
        if (req.query.disponible === "false") filtro.disponible = false;

        const libros = await this.libroService.findAll(filtro);
        res.status(200).json(libros);
    };

    findById = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        const libro = await this.libroService.findById(req.params.id);
        res.status(200).json(libro);
    };

    update = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        const libro = await this.libroService.update(req.params.id, req.body);
        res.status(200).json(libro);
    };

    cambiarDisponibilidad = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        const libro = await this.libroService.cambiarDisponibilidad(req.params.id, req.body?.disponible);
        res.status(200).json(libro);
    };

    delete = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
        await this.libroService.delete(req.params.id);
        res.status(204).send();
    };
}