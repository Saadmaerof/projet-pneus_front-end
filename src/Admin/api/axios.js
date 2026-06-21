import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // Modifiez l'URL et le port selon votre configuration Laravel
  headers: {
    'Accept': 'application/json'
  }
});

// Intercepteur pour injecter automatiquement le token Laravel Sanctum / Passport
api.interceptors.request.use(
  (config) => {
    // Récupérer le token stocké sous "adminToken"
    const token = localStorage.getItem('adminToken');
    
    // Si le token existe, on l'ajoute dans l'en-tête Authorization
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    // Gérer l'erreur de requête ici si nécessaire
    return Promise.reject(error);
  }
);

export default api;