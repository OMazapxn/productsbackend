import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import {
    getProducts,
    createProduct,
    getProduct,
    deleteProduct,
    updateProductWithoutImage,
    updateProductWithImage,
    getAllProducts
} from '../controllers/products.controller.js'

//Importamos el validationSchema
import { validateSchema } from '../middlewares/validateSchema.js';

//Importamos el esquema de validación de productos
import { productSchema, productUpdateSchema } from '../schemas/product.schemas.js'

//Importamos el middleware para subir imagenes a Cloudinary
import { uploadToCloudinary } from '../middlewares/uploadImage.js';

//Importamos el middleware para administrador
import { isAdmin } from '../middlewares/isAdmin.js';

//Importamos el middleware para validar los ID
import { validateId } from '../middlewares/validateId.js';

const router = Router();

//Ruta para obtener todos los productos para la compra
router.get('/getallproducts', authRequired, getAllProducts);

//Ruta para obtener todos los productos
router.get('/products', authRequired, isAdmin, getProducts);

//Ruta para crear un producto
router.post('/products', authRequired, isAdmin, uploadToCloudinary, validateSchema(productSchema), createProduct);

//Ruta para obtener un producto por Id
router.get('/products/:id', authRequired, validateId(), isAdmin, getProduct);

//Ruta para eliminar un producto
router.delete('/products/:id', authRequired, validateId(), isAdmin, deleteProduct);

//Ruta para actualizar un producto sin actualizar la imagen
router.put('/products/:id', authRequired, validateId(), isAdmin, validateSchema(productUpdateSchema), updateProductWithoutImage);

//Ruta para actualizar un producto y CAMBIAR la imagen
router.put('/products/updatewithimage/:id', authRequired, validateId(), isAdmin, uploadToCloudinary,
                    validateSchema(productSchema), updateProductWithImage);


export default router;
