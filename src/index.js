import app from './app.js';
import { connectDB } from './db.js';
import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';

//Configuramos la lectura de variables de entorno
//para configurar la conexión a cloudinary
dotenv.config();

connectDB();

cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET
})

//Render asigna el puerto en la variable PORT, en local usamos el 4000
app.listen(process.env.PORT || 4000);
console.log('Servidor corriendo en el puerto 4000');

