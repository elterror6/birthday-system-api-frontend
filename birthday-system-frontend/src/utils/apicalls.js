import API from './api.js';
import axios from 'axios';
import config from '../config.js';

export {
    getAllEnigmas,
    getEnigma,
    getAllPistasDeEnigma,
    getPistaDeEnigma,
    setSolucion
}

function getAllEnigmas() {
    return API.get('/api/enigmas').then(res => res.data).catch((error) => {
        console.error("[ERROR] Error al traer los enigmas.", error);
        throw error;
    });
}

function getEnigma(idenigma) {
    return API.get('/api/enigmas/'+idenigma).then(res => res.data).catch((error) => {
        console.error("[ERROR] Error al traer el enigma " + idenigma+".", error);
        throw error;
    });
}

function getAllPistasDeEnigma(idenigma) {
    return API.get('/api/enigmas/'+idenigma+'/pistas').then(res => res.data).catch((error) => {
        console.error("[ERROR] Error al traer las pistas del enigma " + idenigma+".", error);
        throw error;
    });
}

function getPistaDeEnigma(idenigma, idpista) {
    return API.get('/api/enigmas/'+idenigma+'/pistas/'+idpista).then(res => res.data).catch((error) => {
        console.error("[ERROR] Error al traer las pistas " + idpista+ " del enigma " + idenigma+".", error);
        throw error;
    });
}

function setSolucion(idenigma, solucionPropuesta) {
    return API.get('/api/enigmas/'+idenigma+'/solucion?solucion_propuesta='+solucionPropuesta).then(res => res.data).catch((error) => {
        console.error("[ERROR] Error al tcomprobar la solución del enigma " + idenigma+".", error);
        throw error;
    });
}
