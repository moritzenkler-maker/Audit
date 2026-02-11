import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Control } from "../entity/Control";

export class ControlController {

    // Fetch all controls
    static async getAll(req: Request, res: Response) {
        try {
            const controlRepository = AppDataSource.getRepository(Control);
            const controls = await controlRepository.find();
            res.json(controls);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error fetching controls" });
        }
    }

    // Create a new control (for seeding or manual entry)
    static async create(req: Request, res: Response) {
        try {
            const controlRepository = AppDataSource.getRepository(Control);
            const { title, standard, control_id, domain } = req.body;

            const newControl = controlRepository.create({
                title, standard, control_id, status: "Not Started"
            });

            await controlRepository.save(newControl);
            res.status(201).json(newControl);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error creating control" });
        }
    }
}
