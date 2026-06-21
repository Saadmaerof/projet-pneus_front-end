import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthClient } from '../App';
import './RendezVousForm.css';

const BASE_URL = "http://localhost:8000"; 

export default function RendezVousForm() {
  const navigate = useNavigate();
  const { auth } = useContext(AuthClient);

  const todayDate = new Date();

  // Gestion des étapes
  const setCurrentStep = (step) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    _setCurrentStep(step);
  };
  const [currentStep, _setCurrentStep] = useState(1); 
  
  // États des données du formulaire
  const [selectedVehicle, setSelectedVehicle] = useState(1); 
  const [selectedServices, setSelectedServices] = useState([1]); 
  const [selectedDate, setSelectedDate] = useState(todayDate); 
  const [selectedTime, setSelectedTime] = useState('15:00'); 
  
  // États UI pour le Calendrier
  const [currentMonth, setCurrentMonth] = useState(new Date(todayDate.getFullYear(), todayDate.getMonth(), 1)); 
  const [description, setDescription] = useState('');
  const [appointmentRef, setAppointmentRef] = useState('RDV-000000');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const months = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const days = ['Lu','Ma','Me','Je','Ve','Sa','Di'];

  // Les catégories de véhicules (L'id 4 utilise bien icon-truck)
  const vehiclesList = [
    { id: 1, name: 'Tourisme', desc: 'Citadine, Berline, Break', iconClass: 'icon-car' },
    { id: 2, name: 'SUV / 4x4', desc: 'Crossover, Tout-terrain', iconClass: 'icon-suv' },
    { id: 3, name: 'Utilitaire', desc: 'Fourgon, Camionnette', iconClass: 'icon-van' },
    { id: 4, name: 'Poids Lourd', desc: 'Transport de marchandises', iconClass: 'icon-truck' },
    { id: 5, name: 'Deux-Roues', desc: 'Moto, Scooter', iconClass: 'icon-moto' },
    { id: 6, name: 'Agricole', desc: 'Tracteur, Engin spécial', iconClass: 'icon-tractor' },
  ];

  const servicesList = [
    { id: 1, name: 'Montage de pneumatiques', desc: 'Remplacement, permutation et valves', iconClass: 'icon-tyre' },
    { id: 2, name: 'Équilibrage complet', desc: 'Ajustement géométrique des roues', iconClass: 'icon-balance' },
    { id: 3, name: 'Réparation & Entretien', desc: 'Mèche, champignon et géométrie', iconClass: 'icon-wrench' },
  ];

  const timeSlots = [
    { time: '08:00', avail: true },
    { time: '09:00', avail: true },
    { time: '10:00', avail: true },
    { time: '11:00', avail: true },
    { time: '13:00', avail: false },
    { time: '14:00', avail: true },
    { time: '15:00', avail: true },
    { time: '16:00', avail: false },
  ];

  const toggleService = (id) => {
    if (selectedServices.includes(id)) {
      setSelectedServices(selectedServices.filter(sId => sId !== id));
    } else {
      if (selectedServices.length < 3) {
        setSelectedServices([...selectedServices, id]);
      } else {
        alert("Vous pouvez sélectionner jusqu'à 3 prestations maximum.");
      }
    }
  };

  const changeMonth = (direction) => {
    const newMonth = new Date(currentMonth.getTime());
    newMonth.setMonth(newMonth.getMonth() + direction);
    setCurrentMonth(newMonth);
  };

  const handleConfirm = async () => {
    const token = auth || localStorage.getItem("clientToken");

    if (!token) {
      alert("Vous devez être connecté pour valider votre rendez-vous.");
      navigate("/account/login");
      return;
    }

    setError(null);

    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');

    const payload = {
      vehicule_id: selectedVehicle,
      description: description || null,
      commande_id: localStorage.getItem('commande_id') ? parseInt(localStorage.getItem('commande_id')) : null,
      lignes: selectedServices.map(id => ({ service_id: id })),
      date: `${year}-${month}-${day}`,
      heure: selectedTime
    };

    try {
      const response = await axios.post(`${BASE_URL}/api/rendezvous/store`, payload, {
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.status === 200 || response.status === 201) {
        const ref = 'RDV-' + response.data.id.toString().padStart(6, '0');
        setAppointmentRef(ref);
        setCurrentStep(4); 
      }
    } catch (error) {
      console.error("Erreur API RDV:", error.response?.data || error.message);
      setError(error.response?.data?.message || "Une erreur est survenue lors du traitement.");
      alert("Une erreur est survenue lors de la validation du rendez-vous.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedDate(todayDate);
    setSelectedTime('15:00');
    setDescription('');
    setSelectedServices([1]);
    setSelectedVehicle(1);
    setCurrentStep(1);
    setError(null);
  };

  const renderCalendarDays = () => {
    const gridDays = [];
    const y = currentMonth.getFullYear();
    const m = currentMonth.getMonth();
    
    const firstDayIndex = new Date(y, m, 1).getDay();
    const offset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
    const totalDays = new Date(y, m + 1, 0).getDate();
    
    const checkToday = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());

    for (let i = 0; i < offset; i++) {
      gridDays.push(<div key={`empty-${i}`} className="cal-day empty"></div>);
    }

    for (let i = 1; i <= totalDays; i++) {
      const date = new Date(y, m, i);
      const isToday = date.toDateString() === checkToday.toDateString();
      const isPast = date < checkToday;
      const isSun = date.getDay() === 0;
      
      let className = "cal-day";
      if (isPast || isSun) className += " past";
      if (isToday) className += " today";
      if (selectedDate && date.toDateString() === selectedDate.toDateString()) className += " selected";

      if (isPast || isSun) {
        gridDays.push(<div key={`day-${i}`} className={className}>{i}</div>);
      } else {
        gridDays.push(
          <div key={`day-${i}`} className={className} onClick={() => setSelectedDate(date)}>
            {i}
          </div>
        );
      }
    }
    return gridDays;
  };

  return (
    <div className="rdv-container">
      {error && <div className="error-banner">{error}</div>}

      {/* ÉTAPE 1 : Configuration du véhicule & des prestations */}
      {currentStep === 1 && (
        <div className="panel-content animate-fade-in">
          <div className="step-header">
            <h2 className="step-title">Sélection des prestations</h2>
            <p className="step-subtitle">Configurez votre demande d'intervention en quelques clics</p>
          </div>

          <p className="section-label">1. Catégorie de véhicule</p>
          <div className="vehicles-grid">
            {vehiclesList.map(v => (
              <div 
                key={v.id} 
                className={`vehicle-card ${selectedVehicle === v.id ? 'selected' : ''}`}
                onClick={() => setSelectedVehicle(v.id)}
              >
                <div className={`vehicle-icon-wrapper ${v.iconClass}`}></div>
                <div className="vehicle-info">
                  <p className="v-name">{v.name}</p>
                  <p className="v-plate">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="section-label">2. Prestations souhaitées (1 à 3 choix)</p>
          <div className="services-list">
            {servicesList.map(s => {
              const isSelected = selectedServices.includes(s.id);
              return (
                <div 
                  key={s.id} 
                  className={`service-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => toggleService(s.id)}
                >
                  <div className="service-left">
                    <span className={`service-icon-box ${s.iconClass}`}></span>
                    <div className="service-info-block">
                      <p className="service-name">{s.name}</p>
                      <p className="service-desc">{s.desc}</p>
                    </div>
                  </div>
                  <div className={`custom-checkbox ${isSelected ? 'checked' : ''}`}></div>
                </div>
              );
            })}
          </div>

          <div className="nav-btns-row single-nav-btn">
            <button 
              className="btn-primary btn-next-step" 
              disabled={selectedServices.length === 0}
              onClick={() => setCurrentStep(2)}
            >
              Choisir une date et heure
            </button>
          </div>
        </div>
      )}

      {/* ÉTAPE 2 : Planification du rendez-vous */}
      {currentStep === 2 && (
        <div className="step-two-layout animate-fade-in">
          <div className="calendar-section">
            <div className="cal-header">
              <button type="button" className="cal-nav-btn cal-nav-btn--prev" onClick={() => changeMonth(-1)}></button>
              <span className="cal-month-title">{months[currentMonth.getMonth()]} {currentMonth.getFullYear()}</span>
              <button type="button" className="cal-nav-btn cal-nav-btn--next" onClick={() => changeMonth(1)}></button>
            </div>
            
            <div className="cal-grid">
              {days.map(d => <div key={d} className="cal-day-name">{d}</div>)}
              {renderCalendarDays()}
            </div>
          </div>

          <div className="time-section">
            <p className="time-section-title">CRENEAUX DISPONIBLES</p>
            <div className="time-slots-grid">
              {timeSlots.map(slot => (
                <button
                  key={slot.time}
                  type="button"
                  className={`slot-button ${!slot.avail ? 'unavailable' : ''} ${selectedTime === slot.time ? 'selected' : ''}`}
                  disabled={!slot.avail}
                  onClick={() => setSelectedTime(slot.time)}
                >
                  {slot.time}
                </button>
              ))}
            </div>
            
            <div className="nav-btns-row">
              <button type="button" className="btn-secondary" onClick={() => setCurrentStep(1)}>Retour</button>
              <button 
                type="button"
                className="btn-primary" 
                disabled={!selectedDate || !selectedTime} 
                onClick={() => setCurrentStep(3)}
              >
                Suivant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ÉTAPE 3 : Notes complémentaires & Validation */}
      {currentStep === 3 && (
        <div className="panel-content animate-fade-in">
          <div className="field-group">
            <label className="field-label">Notes complémentaires pour l'atelier (Optionnel)</label>
            <textarea 
              placeholder="une description pour ton vehicule et qu'est ce que tu veux pour les services  "
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <p className="section-label">Récapitulatif de l'intervention</p>
          <div className="summary-wrapper">
            <div className="summary-item">
              <span className="summary-lbl">Type de véhicule</span>
              <span className="summary-val">{vehiclesList.find(v => v.id === selectedVehicle)?.name}</span>
            </div>
            <div className="summary-item">
              <span className="summary-lbl">Prestations</span>
              <span className="summary-val">
                {selectedServices.map(id => servicesList.find(s => s.id === id)?.name).join(', ') || '—'}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-lbl">Planification</span>
              <span className="summary-val">
                {selectedDate ? selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '—'}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-lbl">Heure d'arrivée</span>
              <span className="summary-val">{selectedTime || '—'}</span>
            </div>
          </div>

          <div className="nav-btns-row">
            <button type="button" className="btn-secondary" disabled={loading} onClick={() => setCurrentStep(2)}>Retour</button>
            <button type="button" className="btn-primary success-btn" disabled={loading} onClick={handleConfirm}>
              {loading ? 'Validation en cours...' : 'Confirmer le Rendez-vous'}
            </button>
          </div>
        </div>
      )}

      {/* ÉTAPE 4 : Confirmation du succès */}
      {currentStep === 4 && (
        <div className="success-screen animate-scale-in">
          <div className="success-checkmark-circle"></div>
          <h3 className="success-heading">Rendez-vous validé !</h3>
          <p className="success-text">
            Votre demande d'intervention pour votre <strong>{vehiclesList.find(v => v.id === selectedVehicle)?.name}</strong> prévue le <strong>{selectedDate?.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</strong> à <strong>{selectedTime}</strong> a bien été enregistrée.
          </p>
          <div className="badge-reference">{appointmentRef}</div>
          <div style={{ marginTop: '2.5rem' }}>
            <button type="button" className="btn-primary" onClick={resetForm}>Planifier une autre intervention</button>
          </div>
        </div>
      )}
    </div>
  );
}