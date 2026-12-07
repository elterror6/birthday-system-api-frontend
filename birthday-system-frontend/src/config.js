const config = {
  // En desarrollo se usa el proxy de Vite; en producción se llama a la API directamente.
  baseURL_API: import.meta.env.DEV ? "" : import.meta.env.VITE_APIURI,
  googleClientID: import.meta.env.VITE_CLIENTID,
};
  
export default config;
