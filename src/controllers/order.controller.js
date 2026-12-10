import Orders from '../models/order.models.js';
import Products from '../models/product.models.js';

const CONST_IVA = 0.16;

//Función para crear una orden
export const createOrder = async (req, res)=> {
    try {
        const { items, payment } = req.body;

        //Obtenemos los productos de la base de datos
        const productIds = items.map((item) => item.productId);
        const products = await Products.find({ _id: { $in: productIds } });

        //Creamos una tabla de productos con el formato {id, {datos del producto}}
        const productsById = new Map(products.map((prod) => [prod._id.toString(), prod]));

        //Antes de armar la orden validamos:
        //1. Que el producto exista en el arreglo de productos obtenido de la base de datos
        //2. Que exista suficiente stock
        for (const item of items) {
            //Extraemos los datos del producto del arreglo de productos
            const product = productsById.get(item.productId);

            //Si el producto no se encontró en el arreglo de productos de la base de datos
            if (!product)
                return res.status(400)
                    .json({message: ['Producto ' + item.productId + ' no encontrado en la base de datos']})
            //Validamos que la cantidad a comprar sea menor que la cantidad que hay en el stock
            if (product.quantity < item.quantity)
                return res.status(400)
                    .json({message: ['No hay suficiente stock en exixtencia para el producto ' + product.name ]})
        }//Fin de for

        //Creamos el arreglo de nuevos productos con
        //el precio real de la base de datos
        const orderItems = items.map(
            (item) => { //Item contiene el item del carrito
                const product = productsById.get(item.productId);
                return {
                    productId: product._id,
                    name: product.name,
                    quantity: item.quantity, //quantity es la cantidad de productos a comprar que viene del frontend
                    price: product.price,
                };
            } //Fin de function (item)
        ); //Fin de orderItems

        //Con los datos del carrito actualizados calculamos el total de productos, subtotal, iva y total
        // Calculamos los totales en el servidor, ignorando los que envió el cliente para evitar inyecciones
        const subTotal = Number(orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2));
        const iva = Number((subTotal * CONST_IVA).toFixed(2));
        const total = Number((subTotal + iva).toFixed(2));
        const totalProducts = orderItems.reduce((acc, item) => acc + item.quantity, 0);

        //Actualizamos el stock restando la cantidad a comprar en el listado de productos de la bd
        for (const item of orderItems) {
            const result = await Products.updateOne(
                { _id: item.productId, quantity: { $gte: item.quantity } },
                { $inc: { quantity: -item.quantity } }, //Restamos el producto al stock
            );

            if (result.modifiedCount === 0) {
                return res.status(500)
                    .json({message: ['No hay suficiente stock en exixtencia para el producto ' + item.name ]})
            }
        }//Fin de for

        //Después de actualizar el stock creamos la orden y la guardamos en la base de datos
        const order = await Orders.create({
            user: req.user.id,
            items: orderItems,
            subTotal,
            iva,
            total,
            totalProducts,
            payment,
            status: 'received',
            timeStamps: Date.now(),
        });
        res.json(order);
    } catch(error){
        console.log(error);
        res.status(400)
            .json({message: ['Error al crear la orden']})
    }
}; //Fin de createOrder

//Función para actualizar el status de una orden
export const updateOrderStatus = async (req, res)=>{
    try {
        const { status } = req.body;
        const order = await Orders.findByIdAndUpdate(
            req.params.id,
            { status },
            { returnDocument: 'after' }
        );
        if (!order)
            return res.status(404)
                .json({message: ['Orden no encontrada']})
        res.json(order);
    } catch(error){
        res.status(400)
            .json({message: ['Error al actualizar la orden']})
    }
}; //Fin de updateOrderStatus

//Función para obtener todas las ordenes (administrador)
export const getAllOrders = async (req, res)=>{
    try {
        const orders = await Orders.find()
            .populate({
                path: 'items.productId',
                model: 'Product',
                select: 'image'
            });
        res.json(orders);
    } catch(error){
        res.status(400)
            .json({message: ['Error al obtener las ordenes']})
    }
}; //Fin de getAllOrders

//Función para obtener las ordenes de un usuario
export const getUserOrders = async (req, res)=>{
    try {
        const orders = await Orders.find({ user: req.user.id })
            .populate({
                path: 'items.productId',
                model: 'Product',
                select: 'image'
            });
        res.json(orders);
    } catch(error){
        res.status(400)
            .json({message: ['Error al obtener las ordenes']})
    }
} //Fin de getUserOrders

//Función para obtener una orden por Id
export const getOrderById = async (req, res)=>{
    try {
        //Obtener una orden por Id
        const order = await Orders.findById({_id: req.params.id})
            .populate( {
                path: 'items.productId',
                model: 'Product',
                select: 'image'
            });
        if (!order) //No se encontró la orden
            return res.status(404)
                .json({message: ['Error no se encontró la orden']})

        res.json(order);
    } catch(error){
        res.status(400)
            .json({message: ['Error al obtener la orden']})
    }
} //Fin de getOrderById

//Función para eliminar una orden
export const deleteOrder = async (req, res)=>{
    try {
        const order = await Orders.findByIdAndDelete(req.params.id);
        if (!order)
            return res.status(404)
                .json({message: ['Orden no encontrada']})
        res.json({message: ['Orden eliminada']});
    } catch(error){
        res.status(400)
            .json({message: ['Error al eliminar la orden']})
    }
} //Fin de deleteOrder
