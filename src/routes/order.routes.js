import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { validateId } from '../middlewares/validateId.js';
import { orderSchema } from '../schemas/order.schema.js';
import {
    createOrder,
    updateOrderStatus,
    getAllOrders,
    getUserOrders,
    getOrderById,
    deleteOrder
} from '../controllers/order.controller.js';

const router = Router();

//Ruta para crear una orden
router.post('/order', authRequired, validateSchema(orderSchema), createOrder);

//Ruta para actualizar el status de una orden por Id
router.put('/order/:id', authRequired, validateId(), updateOrderStatus);

//Ruta para obtener todas las ordenes para el administrador
router.get('/order', authRequired, isAdmin, getAllOrders);

//Obtener todas las ordenes para un usuario
router.get('/order/getuserorders', authRequired, getUserOrders);

//Obtener una orden por id
router.get('/order/:id', authRequired, validateId(), getOrderById);

//Eliminar una orden
router.delete('/order/:id', authRequired, isAdmin, validateId(), deleteOrder)

export default router;
