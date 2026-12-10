import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        items: [
            {
                productId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                    required: true,
                },
                name: {
                    type: String,
                    required: true,
                },
                price: {
                    type: Number,
                    required: true,
                },
                quantity: { //Cantidad de productos comprados
                    type: Number,
                    required: true,
                    min: 1
                },
            }
        ],
        subTotal: {
            type: Number,
            required: true
        },
        iva: {
            type: Number,
            required: true
        },
        total: {
            type: Number,
            required: true
        },
        totalProducts: {
            type: Number,
            required: true
        },
        payment: {
            paymentMethod: {
                type: String,
                enum: ['card', 'pickup'],
                required: true
            },
            cardDetails: {
                cardNumber: {
                    type: String,
                    required: function (){
                        return this.payment.paymentMethod === 'card'
                    }
                },
            }, //Fin de cardDetails
            shippingAddress: {
                address: {
                    type: String,
                    required: true,
                    trim: true,
                    required: function (){
                        return this.payment.paymentMethod === 'card'
                    }
                },
                name: {
                    type: String,
                    required: true,
                    trim: true,
                    required: function (){
                        return this.payment.paymentMethod === 'card'
                    }
                },
                phone: {
                    type: String,
                    required: true,
                    trim: true,
                    required: function (){
                        return this.payment.paymentMethod === 'card'
                    },
                    validate: {
                        validator: function (v){
                            return /^[\d\s\+\-\(\)]{7,20}$/.test(v)
                        },
                        message: props => `${props.value} no es un número de teléfono válido`
                    }
                },
            }, //Fin de shippingAddress
            userName: {
                type: String,
                trim: true,
                required: function (){
                    return this.payment.paymentMethod === 'pickup'
                },
            }, //Fin de userName
        }, //Fin de paymentMethod
        status: {
            type: String,
            enum: ['received', 'confirmed', 'cancelled', 'delivered'],
            default: 'received'
        }, //Fin de status
    },
    {
        timestamps: true
    }
); //Fin de OrderSchema

export default mongoose.model('Orders', OrderSchema);
