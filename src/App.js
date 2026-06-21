
import Page1 from './Client/Page1';
import Page2 from './Client/Page2';
import Page3 from './Client/Page3';
import LoginModal from './Client/LoginModal';
import { Routes, Route, useLocation } from 'react-router-dom';
import Pagepanier from './Client/Pagepanier';
import Navbar from './Client/Navbar';
import RegisterModal from './Client/RegisterModal';
import ProfileModal from './Client/ProfileModal';
import axios from 'axios';
import React, { useState, useEffect } from 'react';
import LoginPortal from './LoginPortal';
import AdminDashboard from './Admin/AdminDashboard';
import TechnicienDashboard from './Technicien/TechnicienDashboard';
import RendezVousForm from './Client/RendezVousForm';
import Home from './Admin/views/Home';
import Pneus from './Admin/views/Pneus';
import Categories from './Admin/views/Categories';
import HistoriqueCommandes from "./Client/HistoriqueCommandes";








 export const WheelIconContext=React.createContext();
 
 export const PanierContext=React.createContext();
  export const AuthClient=React.createContext();
    export const Client=React.createContext();
 export const AuthUser=React.createContext();
    export const User=React.createContext();


  export const TotalItemsContext =React.createContext();

 const WheelIcon = ({ size , opacity = 1,color = "#000" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 38 38" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    style={{ opacity }}
  >
    
              <circle cx="19" cy="19" r="17" stroke="#1e90ff" strokeWidth="3"/>
              <circle cx="19" cy="19" r="11" stroke="#ddd" strokeWidth="1.5" strokeDasharray="3 2"/>
              <circle cx="19" cy="19" r="7" fill="#f5f5f5" stroke="#ccc" strokeWidth="1.2"/>
              <line x1="19" y1="12"   x2="19"   y2="16.5" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="19" y1="21.5" x2="19"   y2="26"   stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="12" y1="19"   x2="16.5" y2="19"   stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="21.5" y1="19" x2="26"   y2="19"   stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="14.1" y1="14.1" x2="17.3" y2="17.3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="20.7" y1="20.7" x2="23.9" y2="23.9" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="23.9" y1="14.1" x2="20.7" y2="17.3" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
              <line x1="17.3" y1="20.7" x2="14.1" y2="23.9" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
               <circle cx="19" cy="19" r="2.5" fill="#ccc"/>
            </svg>
 
);


function App() {
  const location = useLocation();
  
  // On vérifie si un arrière-plan a été passé dans le Link (state)
  const state = location.state;
  const backgroundLocation = state && state.backgroundLocation;

   const [cart, setCart] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [client, setClient] = useState();
    const [auth, setAuth] = useState();
    const [user, setUser] = useState();
    const [authUser, setAuthUser] = useState();

useEffect(() => {
  async function getClientData() {
    // 1. On cherche d'abord la clé (dans le state ou le localStorage)
    const tokenActuel = auth || localStorage.getItem("clientToken");

    // 2. Si on n'a vraiment aucun token nulle part, on nettoie tout et on s'arrête
    if (!tokenActuel) {
      if (client) setClient(null); // Sécurité : si on n'a pas de token, on ne doit pas avoir de client
      return;
    }

    // 3. Cas soulevé : Si auth est vide mais qu'on a le token local, on répare le state 'auth'
    if (!auth && tokenActuel) {
      setAuth(tokenActuel);
    }

    // 5. On fait la requête API seulement si le client n'est pas encore chargé en mémoire
    if (!client) {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/client", {
          headers: {
            Authorization: `Bearer ${tokenActuel}`,
          },
        });

        if (res.data) {
          setClient(res.data);
        }
      } catch (err) {
        console.error("Impossible de récupérer le profil client", err);
        // Si le token local était expiré (401), on nettoie tout proprement
        if (err.response?.status === 401) {
          localStorage.removeItem("clientToken");
          setAuth(null);
          setClient(null);
        }
      }
    }
  }

  // CONDITION CORRIGÉE : On exécute la fonction si le client n'est pas chargé 
  // OU si le state 'auth' s'est vidé alors qu'il ne devrait pas.
  if (!client || !auth) {
    getClientData();
  }

}, [auth, client]);

  return (
    <>
    <Client value={{client,setClient}}>
    <AuthClient value={{auth,setAuth}}>
     <TotalItemsContext value={{totalItems,setTotalItems}}>
    <PanierContext value={{cart,setCart}}>
    <WheelIconContext value={WheelIcon}>
      <AuthUser.Provider value={{authUser,setAuthUser}}>
    <User.Provider value={{user,setUser}}>

<Routes location={backgroundLocation || location}>
        <Route path="/" element={<Navbar WheelIcon={WheelIcon} />}>
          <Route path="" element={<Page1 />} />
          <Route path=":id/pneus/" element={<Page2 />} />
          <Route path="pneus" element={<Page3 />} />
          <Route path="panier" element={<Pagepanier />} />
          <Route path="rendezvous" element={<RendezVousForm />} />
          <Route path="/historiquecommandes" element={<HistoriqueCommandes />} />
        </Route>
      </Routes>

      {/* Si un modal doit être ouvert, on affiche les routes des modaux AU-DESSUS */}
      {backgroundLocation && (
        <Routes>
          <Route path="/account/login" element={<LoginModal />} />
          <Route path="/account/register" element={<RegisterModal />} />
          <Route path="/account/profil" element={<ProfileModal />} />
        </Routes>
      )}

<Routes >

<Route path="connexion" element={< LoginPortal/>} />
<Route path="admin/*" element={<AdminDashboard />} />
<Route path="technicien" element={<TechnicienDashboard />} />



</Routes>



</User.Provider>
</AuthUser.Provider>
</WheelIconContext>
</PanierContext>
</TotalItemsContext>
</AuthClient>
</Client>
   </>
  );
}

export default App;
