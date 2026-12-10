import { z } from 'zod';

//Esquema para un item del carrito
const cartItemSchema = z.object({
    productId: z.string('El id del producto es requerido'),
    quantity: z.number('La cantidad debe ser un número válido')
        .min(0, 'La cantidad debe ser mayor o igual a 0')
});

//Esquema para los detalles de la tarjeta
const cardDetailSchema = z.object({
    cardNumber: z.string('Terminación de tarjeta requerida')
        .trim()
        .max(4, {
            error: 'Terminación de tarjeta inválido'
        })
        .regex(/^\d{4}$/, 'Terminación de tarjeta inválido'),
});

//Esquema para la dirección de envío
const shippingAddressSchema = z.object({
    address: z.string('La dirección es requerida')
        .trim()
        .min(5, {
            error: 'La dirección debe tener al menos 5 caracteres'
        }),
    name: z.string('El nombre es requerido')
        .trim()
        .min(3, {
            error: 'El nombre debe tener al menos caracteres'
        }),
    phone: z.string('El teléfono es requerido')
        .trim()
        .min(7, {
            error: 'El teléfono debe tener al menos 7 caracteres'
        })
        .max(20, {
            error: 'El teléfono no puede exceder 20 caracteres'
        })
        .regex(/^[\d\s\+\-\(\)]{7,20}$/, 'Número de teléfono inválido')
});

//Union discriminada para el método de pago (card o pickup, pero no ambos)
const paymentMethodSchema = z.discriminatedUnion('paymentMethod', [
    z.object({
        paymentMethod: z.literal('card'),
        cardDetails: cardDetailSchema,
        shippingAddress: shippingAddressSchema,
    }),
    z.object({
        paymentMethod: z.literal('pickup'),
        userName: z.string('El nombre es requerido')
    })
]);

//Esquema principal para la orden de compra
export const orderSchema = z.object({
    items: z.array(cartItemSchema)
        .min(1, "La orden debe tener al menos un producto"),

    //Método de envío para discriminar la union (card o pickup, pero no ambos)
    payment: paymentMethodSchema,

    //Datos para el estado del pedido y la fecha y hora de creación
    status: z.enum(['received', 'confirmed', 'cancelled', 'delivered'])
        .default('received'),
}); //Fin de orderSchema
