import User from '../models/user.models.js';
import Role from '../models/roles.models.js';
import bcryptjs from 'bcryptjs';
import { createAccessToken } from '../libs/jwt.js';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';

//Configuramos las variables de entorno
dotenv.config();

//Obtenemos el rol del usuario para el registro de usuarios
const roleUser = process.env.SETUP_ROLE_USER;
//Obtenemos el rol de administrador para el login
const roleAdmin = process.env.SETUP_ROLE_ADMIN;

//Función para registrar usuarios
export const register = async (req, res)=>{
    const {username, email, password} = req.body;

    try {
        //Validamos que el email no esté registrado en la base de datos
        const userFound = await User.findOne({email});

        if (userFound)//Ya se encuentra este email registrado en la db
            return res.status(400) //Retornamos error en el registro
                    .json({message: ["El email ya está registrado"]})

        const passwordHash = await bcryptjs.hash(password, 10);

        //Obtenemos el rol por defecto para usuarios
        //Y lo agregamos al usuario para guardarlo en la db con ese rol
        const role = await Role.findOne({role: roleUser});
        if (!role) //No se encuentra el rol de usuarios inicializado
            return res.status(400) //Retornamos error en el registro
                .json({message: ["El rol para usuarios no está definido"]})

        const newUser = new User({
            username,
            email,
            password: passwordHash,
            role: role._id
        });
        const userSaved = await newUser.save()
        //console.log(userSaved);

        //Generamos la cookie de inicio de sesión
        const token = await createAccessToken({id: userSaved._id});

        //Verificamos si el token de inicio de sesión lo generamos para el entorno local
        //de desarrollo, o lo generamos para el servidor en la nube
        if (process.env.ENVIRONMENT=="local"){
            res.cookie('token', token, {
                sameSite: 'lax' //back y front locales para desarrollo
            });
        } else {
            res.cookie('token', token, {
                sameSite: 'none', //Front y back en dominios distintos de Render
                secure: true,       //https en deployment
                httpOnly: true,     //para que JavaScript del navegador no pueda leerla (anti XSS)
            });
        }

        res.json({
            username: userSaved.username,
            email: userSaved.email,
            isAdmin: false
        });
    } catch (error) {
        res.status(400)
            .json({message:['Error al registrar usuario']})
        console.log(error)
    }
}; //Fin de register

//Función para iniciar sesión
export const login = async (req, res)=>{
    const { email, password } = req.body;
    try {
        //Buscamos el email en la bd
        const userFound = await User.findOne({email});

        if (!userFound)//No se encuentra en la db
            return res.status(400)
                    .json({message: ["Usuario no encontrado"]})

        //Comparamos el password que envió el usuario con el de la db
        const isMatch = await bcryptjs.compare(password, userFound.password);
        if (!isMatch) //No coinciden
            return res.status(400)
                    .json({message: ["Password no coincide"]});

        //Existe en la bd y su password es correcto
        //Generamos el token de inicio de sesión y retornamos sus datos
        const token = await createAccessToken({id: userFound._id});

        //Verificamos si el token de inicio de sesión lo generamos para el entorno local
        //de desarrollo, o lo generamos para el servidor en la nube
        if (process.env.ENVIRONMENT=="local"){
            res.cookie('token', token, {
                sameSite: 'lax' //back y front locales para desarrollo
            });
        } else {
            res.cookie('token', token, {
                sameSite: 'none', //Front y back en dominios distintos de Render
                secure: true,       //https en deployment
                httpOnly: true,     //para que JavaScript del navegador no pueda leerla (anti XSS)
            });
        }

        //Obtenemos el rol del usuario, para comprobar si el usuario
        //que inicia sesión es administrador o usuario regular, además, de verificar
        //que el rol exista en la base de datos
        const role = await Role.findById({_id: userFound.role});
        if(!role) //No se encuentra el rol de usuarios inicializados
            return res.status(400) //Retornamos error en el login
                .json({message:['El rol para el usuario no está definido']})

        //Consultamos si el usuario es administrador o regular
        const roleAdminDB = await Role.findOne({role: roleAdmin});
        let isAdmin = false;
        //Comprobamos si el rol del usuario es igual al rol administrador
        if (roleAdminDB.role === role.role)
            isAdmin = true;

        res.json({
            username: userFound.username,
            email: userFound.email,
            isAdmin: isAdmin
        });
    } catch (error) {
        console.log(error);
        res.status(400)
            .json({message:['Error al iniciar sesión']})
    }
};//Fin de login

export const logout = (req, res) =>{
    //Para borrar la cookie hay que usar las mismas opciones con las que se creó,
    //si no, el navegador ignora el borrado (front y back en dominios distintos)
    if (process.env.ENVIRONMENT=="local"){
        res.cookie("token", "", {
            expires: new Date(0),
            sameSite: 'lax',
        });
    } else {
        res.cookie("token", "", {
            expires: new Date(0),
            sameSite: 'none',
            secure: true,
            httpOnly: true,
        });
    }
    return res.sendStatus(200);
}

//Función para perfil del usuario
export const profile = async (req, res)=>{
    const userFound = await User.findById(req.user.id)

    if(!userFound) //No se encontró el id en la base de datos
        return res.status(400)
                .json({message: ["Usuario no encontrado"]})

    //Obtenemos el rol del usuario que inició sesión
    //y lo agregamos al return de los datos del usuario
    const role = await Role.findById({_id: userFound.role});
    if(!role) //No se encuentra el rol de usuarios inicializados
        return res.status(400) //Retornamos error al obtener el rol en profile
            .json({message:['El rol para el usuario no está definido']})

    res.json({
        username: userFound.username,
        email: userFound.email,
        role: role.role
    });
}//Fin de profile

//Función para validar el token de inicio de sesión
export const verifyToken = async (req, res)=>{
    try {
        const { token } = req.cookies;
        if(!token)
            return res.status(401).json({message: ['No autorizado']});

        const payload = jwt.verify(token, TOKEN_SECRET, { algorithms: ['HS256'] });

        const userFound = await User.findById(payload.id).populate('role');
        if (!userFound)
            return res.status(401).json({message: ['No autorizado' ]});

        if(!userFound.role)
            return res.status(401).json({message: ['No autorizado, error en la cuenta, contacta al administrador']});

        let isAdmin = false;
        if (roleAdmin === userFound.role.role)
            isAdmin = true;

        res.json({
            username: userFound.username,
            email: userFound.email,
            isAdmin
        })
    } catch (error) {
        return res.status(401).json({message:['No autorizado']})
    }
}; //Fin de verifyToken
