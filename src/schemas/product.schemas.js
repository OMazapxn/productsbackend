import { z } from 'zod';

export const productSchema = z.object({
    name: z.string('Nombre de producto requerido')
            .trim()
            .min (3,'El nombre del producto debe tener al menos 1 caracter'),
    price: z.string()
            .transform( (val)=>parseFloat(val))
            .pipe(
                z.number('Precio del producto requerido')
                 .positive("El número debe ser mayor a 0")
                 .refine( (val)=> !isNaN(val), {error: 'El precio debe ser un número válido'})
            ),
    quantity: z.string()
            .transform( (val)=>parseFloat(val))
            .pipe(
                z.number('Cantidad del producto requerido')
                 .positive("La cantidad debe ser mayor a 0")
                 .refine( (val)=> !isNaN(val), {error: 'La cantidad debe ser un número válido'})
            )
});//Fin de productSchema

export const productUpdateSchema = z.object({
    name: z.string('Nombre de producto requerido')
            .trim()
            .min (3,'El nombre del producto debe tener al menos 1 caracter'),
    price: z.string()
            .transform( (val)=>parseFloat(val))
            .pipe(
                z.number('Precio del producto requerido')
                 .positive("El número debe ser mayor a 0")
                 .refine( (val)=> !isNaN(val), {error: 'El precio debe ser un número válido'})
            ),
    quantity: z.string()
            .transform( (val)=>parseFloat(val))
            .pipe(
                z.number('Cantidad del producto requerido')
                 .positive("La cantidad debe ser mayor a 0")
                 .refine( (val)=> !isNaN(val), {error: 'La cantidad debe ser un número válido'})
            )
});//Fin de productUpdateSchema
