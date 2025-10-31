import zod_validation from "zod"

//module.exports ={validarTask, validarParcialTask};

// Esquema de validacion para la creacion de Taskes

const taskSchema  = zod_validation.object({
    title: zod_validation.string(),
    description: zod_validation.string(),
    completed: zod_validation.boolean().default(false), 
});

export function validarTask(object){
    return taskSchema.safeParse(object);
}

// permite laa validacion de alguno de los campos 
export function validarParcialTask(object){
    return taskSchema.partial().safeParse(object);
}

