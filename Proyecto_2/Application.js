///////////////--------------- Modulos importacion  ----------------///////////////
// Importar el modulo Express
import express, { json } from 'express'; 
// importar middleware de CORS (Cross-Origin Resource Sharing)  --- resuelve problemas de origen de la solicitud.
import cors from 'cors';
// importar las funciones de validacion creadas
import { validarTask, validarParcialTask } from './Validacion_Datos.js'; // debe incluirse la extension de los archivos.
// ----------------------------------------------------------------------


////////////////// ---- Contruir la aplicacion Express ---- //////////////////
const app = express();


///////////////--------------- Middlewares ----------------///////////////

// middleware para parsear los datos del request a JSON
app.use(json());


// base de datos 
import mysql from 'mysql2/promise';

const connection = await mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'MYSQL123',
  database: 'task'
});

// middleware CORS
app.use(cors({
    origin: (origin, callback) => {
        const ACCEPTED_ORIGINS = ['http://localhost:3000', 'https://myapp.com'];
        if(ACCEPTED_ORIGINS.includes(origin) || !origin){
            return callback(null, true);
        }
        return callback(new Error('Origen no permitido por CORS'));
    }
        
}));



// ----------------------------------------------------------------------
app.disable('x-powered-by'); // Eliminar Header de eqtiqueta de express



///////////////// ------------- Rutas -------------- //////////////////

// rutas para API de tareas
app.get('/api/tasks', async (req, res) => {
    try {
        const [rows_task] = await connection.query('SELECT * FROM tasks');
        if (!rows_task || rows_task.length === 0) {
            return res.status(404).json({ message: 'No hay tareas disponibles' });
        }
        res.json(rows_task);
    } catch (error) {
        res.status(500).json({ message: 'Error al consultar las tareas', error: error.message });
    }
});





app.post('/api/tasks', async (req, res) => {
    const validacion = validarTask(req.body);
    if (validacion.error) {
        return res.status(400).json(JSON.parse(validacion.error.message));
    }
    const { title, description, completed } = validacion.data;
    try {
        const [result_db] = await connection.query(
            `INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)`,
            [title, description, completed]
        );
        if (!result_db || result_db.affectedRows === 0) {
            return res.status(500).json({ message: 'Error al crear la tarea' });
        }
        return res.status(201).json({ message: 'tarea creada' });
    } catch (error) {
        return res.status(500).json({ message: 'Error en la base de datos', error: error.message });
    }
});


app.put('/api/tasks/:id', async (req,res)=>{
    
    const {id} = req.params;

    if(!id){
        return res.status(404).json({message: 'Task no encontrada'});
    }

    const validacion = validarParcialTask(req.body)
    if(validacion.error){
        return res.status(400).json(JSON.parse(validacion.error.message))
    }
    //actualizar campos
    const { title, description, completed } = validacion.data;
    try {
        const [result_db] = await connection.query(
            'UPDATE tasks SET title = ?, description = ?, completed = ? WHERE id = ?', [title, description, completed, id]
        );
        if (!result_db || result_db.affectedRows === 0) {
            return res.status(500).json({ message: 'Error al actualizar la tarea' });
        }
        return res.status(200).json({ message: 'tarea actualizada' });
    } catch (error) {
        return res.status(500).json({ message: 'Error en la base de datos', error: error.message });
    }
})


app.delete('/api/tasks/:id', async (req, res)=>{
    const {id} = req.params;

    if(!id){
        return res.status(404).json({message: 'Task no encontrada'});
    }
    
    try {
        const [result_db] = await connection.query(
            'DELETE FROM tasks WHERE id = ?', [id]
        );
        if (!result_db || result_db.affectedRows === 0) {
            return res.status(500).json({ message: 'Error al Eliminar la tarea' });
        }
        return res.status(200).json({ message: 'tarea Eliminada' });
    } catch (error) {
        return res.status(500).json({ message: 'Error en la base de datos', error: error.message });
    }
});





// Usado para cualquier otra ruta que no esté definida
app.use((req, res)=>{
    res.status(404).json({message: 'Ruta no encontrada'});
});



///////////////// ------------- Servidor -------------- //////////////////

// Declaracion de numero de Puerto
const PORT = process.env.PORT ?? 3001;

// Escuchar la apliacion en el puerto
app.listen(PORT, ()=>{
    console.log("Servidor activado");
})
