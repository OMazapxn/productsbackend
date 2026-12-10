import {TOKEN_SECRET} from '../config.js'
import jwt from 'jsonwebtoken';

export const authRequired = (req, res, next)=>{
    //Obtenemos las cookies
    const {token} = req.cookies;

    if (!token) //Si no hay token en las cookies
        return res.status(401)
                .json({message: ["No token, authorización denegada"]});

    //Verificamos el token
    jwt.verify(token, TOKEN_SECRET, (err, user)=>{ //user = decoded
        if (err) //Si hay error al validar el token
            return res.status(403)
                    .json({message: ['Token invalido']});

        //Si no hay error en el token, guardamos el usuario que inició sesión
        //en el objeto request
        req.user = user;
        next();
    })
}//Fin de authRequired