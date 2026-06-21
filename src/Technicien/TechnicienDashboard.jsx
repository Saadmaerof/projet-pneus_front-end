import { useState, useEffect, useContext, useCallback } from "react";
import { AuthUser, User } from "../App";
import "./TechnicienDashboard.css";
import { useNavigate } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api";

export default function TechnicienDashboard() {

   const navigate = useNavigate();
  const { authUser,setAuthUser } = useContext(AuthUser);
  const { user }     = useContext(User);
  const token        = authUser;

  const [rendezvous, setRendezvous]       = useState([]);
  const [myUsersId, setMyUsersId]         = useState(null);
  const [counts, setCounts]               = useState({
    nombre_rendezvous: 0, lignes_validees: 0,
    lignes_en_cours: 0, "lignes_terminées": 0,
  });
  const [selectedLigne, setSelectedLigne] = useState(null);
  const [selectedRdv, setSelectedRdv]     = useState(null);
  const [openGroups, setOpenGroups]       = useState({});
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [modalOpen, setModalOpen]         = useState(false);
  const [modalLigneId, setModalLigneId]   = useState(null);
  const [duree, setDuree]                 = useState("");
  const [tarif, setTarif]                 = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [notif, setNotif]                 = useState(null);
  const [profilOpen, setProfilOpen]       = useState(false);
  const [notifCount]                      = useState(3); // à brancher sur une vraie API

  const getHeaders = useCallback(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  }), [token]);

  const showNotif = (msg, type = "success") => {
    setNotif({ msg, type });
    setTimeout(() => setNotif(null), 3500);
  };

  const fetchData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [rdvRes, countRes] = await Promise.all([
        fetch(`${API_BASE}/technicien/rendezvous`, { headers: getHeaders() }),
        fetch(`${API_BASE}/rendezvous/technicien/count`, { headers: getHeaders() }),
      ]);
      if (!rdvRes.ok || !countRes.ok) throw new Error("Erreur de chargement");
      const rdvJson   = await rdvRes.json();
      const countJson = await countRes.json();
      setRendezvous(rdvJson.data || []);
      setCounts(countJson.data || {});
      const apiUsersId = rdvJson["users_id concerne"] ?? rdvJson.users_id_concerne ?? null;
      setMyUsersId(apiUsersId ?? user?.id ?? null);
      const groups = {};
      (rdvJson.data || []).forEach((r) => { groups[r.id] = true; });
      setOpenGroups(groups);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, getHeaders, user?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const isMaLigne = useCallback((ligne) => {
    if (myUsersId !== null && myUsersId !== undefined)
      return ligne.technicien?.users_id === myUsersId;
    return ligne.technicien?.nom === user?.nom && ligne.technicien?.prenom === user?.prenom;
  }, [myUsersId, user]);

  const toggleGroup = (id) => setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleSelectLigne = (ligne, rdv) => {
    if (!isMaLigne(ligne)) return;
    setSelectedLigne(ligne);
    setSelectedRdv(rdv);
  };

  const handleChangerStatut = async (ligneId, statut) => {
    if (statut === "en cours") { setModalLigneId(ligneId); setModalOpen(true); return; }
    setActionLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/ligne-rendezvous/${ligneId}/changer-statut`, { method: "PUT", headers: getHeaders() });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Erreur");
      showNotif("Statut mis à jour : En cours.");
      await fetchData();
      setSelectedLigne(null); setSelectedRdv(null);
    } catch (e) { showNotif(e.message, "error"); }
    finally { setActionLoading(false); }
  };

  const handleTerminer = async () => {
    if (!duree || !tarif) { showNotif("Veuillez saisir la durée et le tarif.", "error"); return; }
    setActionLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/ligne-rendezvous/${modalLigneId}/changer-statut`, {
        method: "PUT", headers: getHeaders(),
        body: JSON.stringify({ duree: parseInt(duree), tarif: parseFloat(tarif) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || "Erreur");
      showNotif(`Intervention terminée — ${duree} min — ${tarif} MAD.`);
      setModalOpen(false); setDuree(""); setTarif("");
      await fetchData(); setSelectedLigne(null); setSelectedRdv(null);
    } catch (e) { showNotif(e.message, "error"); }
    finally { setActionLoading(false); }
  };

  const svcClass = (nom) => {
    if (!nom) return "";
    const n = nom.toLowerCase();
    if (n.includes("montage"))                       return "svc-montage";
    if (n.includes("équil") || n.includes("equil")) return "svc-equilibrage";
    return "svc-reparation";
  };

  const Badge = ({ statut }) => {
    const map = {
      "validé":     { cls: "badge-validee",    dot: "d-validee",    label: "Validé" },
      "en cours":   { cls: "badge-inprogress", dot: "d-inprogress", label: "En cours" },
      "terminé":    { cls: "badge-done",       dot: "d-done",       label: "Terminé" },
      "en attente": { cls: "badge-attente",    dot: "d-attente",    label: "En attente" },
    };
    const b = map[statut] || { cls: "badge-validee", dot: "d-validee", label: statut || "—" };
    return <span className={`badge ${b.cls}`}><span className={`dot ${b.dot}`} />{b.label}</span>;
  };

  const nomComplet = (obj) => obj ? `${obj.prenom ?? ""} ${obj.nom ?? ""}`.trim() : "—";

  const monNom = user?.prenom && user?.nom
    ? `${user.prenom} ${user.nom}`
    : (() => {
        const l = rendezvous.flatMap(r => r.ligne_rendezvous || []).find(l => isMaLigne(l));
        return l ? `${l.technicien.prenom} ${l.technicien.nom}` : "Technicien";
      })();

  const monInitiale = monNom.charAt(0).toUpperCase();

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  if (loading) return (
    <div className="tdb-loader"><div className="tdb-spinner" /><p>Chargement du planning...</p></div>
  );
  if (error) return (
    <div className="tdb-error"><span>⚠ {error}</span><button onClick={fetchData}>Réessayer</button></div>
  );
  // Fonction de déconnexion à ajouter dans le composant
const handleLogout = async () => {
  try {
    await fetch("http://127.0.0.1:8000/api/user/logout", {
      method: "DELETE",
      headers: getHeaders() 
    });
  } catch (err) {
    console.error("Erreur lors de la déconnexion:", err);
  } finally {
    // Nettoyage local quel que soit le résultat de l'appel
    localStorage.removeItem("token");
    setAuthUser(null);
    setProfilOpen(false);
    navigate("/connexion");
  }
};

  return (
    <div className="tdb">

      {/* ── NAVBAR FIXE ─────────────────────────────────────── */}
      <nav className="tdb-navbar">
        <div className="tdb-navbar-brand">
          <span className="tdb-navbar-logo">🔧</span>
          <span className="tdb-navbar-title">Espace Technicien</span>
        </div>
        <div className="tdb-navbar-right">
          <span className="tdb-navbar-date">{today}</span>

          {/* Icône notification */}
          <button className="tdb-notif-btn" title="Notifications">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {notifCount > 0 && (
              <span className="tdb-notif-badge">{notifCount}</span>
            )}
          </button>

          {/* Avatar + profil */}
          <button className="tdb-avatar-btn" onClick={() => setProfilOpen(true)} title="Mon profil">
            <div className="tdb-avatar">{monInitiale}</div>
            <div className="tdb-avatar-info">
              <span className="tdb-avatar-name">{monNom}</span>
              <span className="tdb-avatar-role">Technicien</span>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
      </nav>

      {/* ── CONTENU (padding-top pour la navbar fixe) ───────── */}
      <div className="tdb-content">

        {/* METRICS */}
        <div className="tdb-metrics">
          <div className="tdb-metric">
            <div className="tdb-metric-label">Rendez-vous</div>
            <div className="tdb-metric-value">{counts.nombre_rendezvous}</div>
            <div className="tdb-metric-sub">du jour</div>
          </div>
          <div className="tdb-metric">
            <div className="tdb-metric-label">Validées</div>
            <div className="tdb-metric-value tdb-val-orange">{counts.lignes_validees}</div>
            <div className="tdb-metric-sub">mes lignes à démarrer</div>
          </div>
          <div className="tdb-metric">
            <div className="tdb-metric-label">En cours</div>
            <div className="tdb-metric-value tdb-val-blue">{counts.lignes_en_cours}</div>
            <div className="tdb-metric-sub">mes lignes actives</div>
          </div>
          <div className="tdb-metric">
            <div className="tdb-metric-label">Terminées</div>
            <div className="tdb-metric-value tdb-val-green">{counts["lignes_terminées"]}</div>
            <div className="tdb-metric-sub">mes lignes clôturées</div>
          </div>
        </div>

        {/* MAIN */}
        <div className="tdb-main">

          {/* LISTE RDV */}
          <div className="tdb-card">
            <div className="tdb-card-title">Planning du jour</div>
            {rendezvous.length === 0 ? (
              <div className="tdb-empty-list">Aucun rendez-vous prévu pour aujourd'hui.</div>
            ) : (
              rendezvous.map((rdv) => {
                const isOpen     = openGroups[rdv.id] !== false;
                const myLines    = (rdv.ligne_rendezvous || []).filter(isMaLigne);
                const otherLines = (rdv.ligne_rendezvous || []).filter((l) => !isMaLigne(l));
                const otherTechs = [...new Set(otherLines.map((l) => nomComplet(l.technicien)))];
                return (
                  <div className="tdb-rdv-group" key={rdv.id}>
                    <div className="tdb-rdv-header" onClick={() => toggleGroup(rdv.id)}>
                      <span className="tdb-rdv-num">RDV-{rdv.id}</span>
                      <span className="tdb-rdv-client">{nomComplet(rdv.client)}</span>
                      <span className="tdb-rdv-cat">{rdv.vehicule || "—"}</span>
                      <Badge statut={rdv.statut} />
                      <span className={`tdb-toggle-icon ${isOpen ? "open" : ""}`}>›</span>
                    </div>
                    {isOpen && (
                      <div className="tdb-rdv-lines">
                        <table className="tdb-lines-table">
                          <thead><tr><th>Heure</th><th>Mon service</th><th>Statut</th></tr></thead>
                          <tbody>
                            {myLines.map((ligne) => (
                              <tr key={ligne.id}
                                className={selectedLigne?.id === ligne.id ? "selected" : ""}
                                onClick={() => handleSelectLigne(ligne, rdv)}>
                                <td className="tdb-td-time">{rdv.heure || "—"}</td>
                                <td><span className={`svc-pill ${svcClass(ligne.service)}`}>{ligne.service || "—"}</span></td>
                                <td><Badge statut={ligne.statut} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {otherTechs.length > 0 && (
                          <div className="tdb-other-tech">
                            <span>👥 Aussi sur ce RDV : {otherTechs.join(", ")} — </span>
                            <span className="tdb-other-svcs">
                              {otherLines.map((l) => (
                                <span key={l.id} className={`svc-pill ${svcClass(l.service)}`}>{l.service}</span>
                              ))}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* DETAIL PANEL */}
          <div className="tdb-detail-panel">
            {!selectedLigne ? (
              <div className="tdb-detail-card tdb-empty">
                <div className="tdb-empty-icon">☝</div>
                <p>Sélectionnez une de vos lignes pour voir les détails</p>
              </div>
            ) : (
              <>
                <div className="tdb-detail-card">
                  <div className="tdb-dsection">Rendez-vous</div>
                  <div className="tdb-drow"><span className="tdb-dkey">N° RDV</span><span className="tdb-dval">RDV-{selectedRdv?.id}</span></div>
                  <div className="tdb-drow"><span className="tdb-dkey">Client</span><span className="tdb-dval">{nomComplet(selectedRdv?.client)}</span></div>
                  <div className="tdb-drow"><span className="tdb-dkey">Catégorie</span><span className="tdb-dval">{selectedRdv?.vehicule || "—"}</span></div>
                  <div className="tdb-drow"><span className="tdb-dkey">Heure</span><span className="tdb-dval">{selectedRdv?.heure || "—"}</span></div>
                  <div className="tdb-drow"><span className="tdb-dkey">Statut RDV</span><span className="tdb-dval"><Badge statut={selectedRdv?.statut} /></span></div>
                </div>
                <div className="tdb-detail-card">
                  <div className="tdb-dsection">Description du client</div>
                  {selectedRdv?.description
                    ? <div className="tdb-desc-box">{selectedRdv.description}</div>
                    : <p className="tdb-desc-empty">Aucune description fournie par le client.</p>}
                </div>


                <div className="tdb-detail-card">
                  <div className="tdb-dsection">Ma ligne</div>
                  <div className="tdb-drow"><span className="tdb-dkey">Service</span><span className="tdb-dval"><span className={`svc-pill ${svcClass(selectedLigne.service)}`}>{selectedLigne.service || "—"}</span></span></div>
                  <div className="tdb-drow"><span className="tdb-dkey">Statut</span><span className="tdb-dval"><Badge statut={selectedLigne.statut} /></span></div>
                  {selectedLigne.duree && <div className="tdb-drow"><span className="tdb-dkey">Durée</span><span className="tdb-dval">{selectedLigne.duree} min</span></div>}
                  {selectedLigne.tarif && <div className="tdb-drow"><span className="tdb-dkey">Tarif</span><span className="tdb-dval">{selectedLigne.tarif} MAD</span></div>}
                </div>
                
                {(selectedRdv?.ligne_rendezvous || []).filter((l) => !isMaLigne(l)).length > 0 && (
                  <div className="tdb-detail-card">
                    <div className="tdb-dsection">Autres techniciens sur ce RDV</div>
                    <div className="tdb-other-list">
                      {(selectedRdv.ligne_rendezvous || []).filter((l) => !isMaLigne(l)).map((l) => (
                        <div key={l.id} className="tdb-other-item">
                          <span>{nomComplet(l.technicien)}</span>
                          <span className={`svc-pill ${svcClass(l.service)}`}>{l.service}</span>
                          <Badge statut={l.statut} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="tdb-detail-card">
                  <div className="tdb-dsection">Actions</div>
                  {selectedLigne.statut === "validé" && (
                    <button className="tdb-btn tdb-btn-primary" disabled={actionLoading} onClick={() => handleChangerStatut(selectedLigne.id, "validé")}>
                      {actionLoading ? "..." : "▶ Démarrer — passer en cours"}
                    </button>
                  )}
                  {selectedLigne.statut === "en cours" && (
                    <button className="tdb-btn tdb-btn-success" disabled={actionLoading} onClick={() => handleChangerStatut(selectedLigne.id, "en cours")}>
                      {actionLoading ? "..." : "✓ Terminer l'intervention"}
                    </button>
                  )}
                  {selectedLigne.statut === "terminé" && (
                    <div className="tdb-closed">🔒 Intervention clôturée</div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── MODALE PROFIL ───────────────────────────────────── */}
     {profilOpen && (
  <div className="tdb-modal-overlay" onClick={() => setProfilOpen(false)}>
    <div className="tdb-modal tdb-profil-modal" onClick={(e) => e.stopPropagation()}>
      <div className="tdb-profil-header">
        <div className="tdb-profil-avatar">{monInitiale}</div>
        <div>
          <div className="tdb-profil-nom">{monNom}</div>
          <div className="tdb-profil-role">Technicien</div>
        </div>
        <button className="tdb-profil-close" onClick={() => setProfilOpen(false)}>✕</button>
      </div>
      <div className="tdb-profil-body">
        <div className="tdb-profil-row">
          <span className="tdb-profil-icon">👤</span>
          <div>
            <div className="tdb-profil-label">Nom complet</div>
            <div className="tdb-profil-val">{monNom}</div>
          </div>
        </div>
        <div className="tdb-profil-row">
          <span className="tdb-profil-icon">✉</span>
          <div>
            <div className="tdb-profil-label">Email</div>
            <div className="tdb-profil-val">{user?.email || "—"}</div>
          </div>
        </div>
        <div className="tdb-profil-row">
          <span className="tdb-profil-icon">🔧</span>
          <div>
            <div className="tdb-profil-label">Rôle</div>
            <div className="tdb-profil-val">Technicien</div>
          </div>
        </div>
      </div>

      <div className="tdb-profil-footer">
        <button className="tdb-logout-btn" onClick={handleLogout}>
         
          Se déconnecter
        </button>
      </div>
    </div>
  </div>
)}


      {/* ── MODAL TERMINER ──────────────────────────────────── */}
      {modalOpen && (
        <div className="tdb-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="tdb-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tdb-modal-title">Terminer l'intervention</div>
            <div className="tdb-modal-field">
              <label>Durée de l'intervention (min)</label>
              <input type="number" min="1" placeholder="ex: 90" value={duree} onChange={(e) => setDuree(e.target.value)} />
            </div>
            <div className="tdb-modal-field">
              <label>Tarif facturé (MAD)</label>
              <input type="number" min="0" placeholder="ex: 450" value={tarif} onChange={(e) => setTarif(e.target.value)} />
            </div>
            <div className="tdb-modal-btns">
              <button className="tdb-btn tdb-btn-success" onClick={handleTerminer} disabled={actionLoading}>
                {actionLoading ? "..." : "✓ Confirmer"}
              </button>
              <button className="tdb-btn" onClick={() => { setModalOpen(false); setDuree(""); setTarif(""); }}>Annuler</button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION TOAST */}
      {notif && (
        <div className={`tdb-notif ${notif.type === "error" ? "tdb-notif-error" : ""}`}>
          {notif.type === "error" ? "⚠ " : "✓ "}{notif.msg}
        </div>
      )}
    </div>
  );
}
