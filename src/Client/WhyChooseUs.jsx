import { useState } from "react";
import "./WhyChooseUs.css";

const services = [
  {
    icon: "ti-tools",
    color: "blue",
    title: "Montage & équilibrage",
    desc: "Installation professionnelle de vos pneus avec équilibrage précis dans nos centres partenaires.",
  },
  {
    icon: "ti-settings",
    color: "green",
    title: "Réparation & entretien",
    desc: "Crevaisons, réparations à froid ou à chaud — nos techniciens interviennent rapidement.",
  },
  {
    icon: "ti-messages",
    color: "amber",
    title: "Conseil expert",
    desc: "Une équipe disponible pour vous guider vers le pneu adapté à votre usage et votre budget.",
  },
  {
    icon: "ti-circle-check",
    color: "purple",
    title: "Garantie qualité",
    desc: "Tous nos pneus sont garantis et certifiés conformes aux normes en vigueur.",
  },
  {
    icon: "ti-car",
    color: "teal",
    title: "Toutes catégories de véhicules",
    desc: "Voitures, SUV, utilitaires, 4x4, motos — des pneus pour chaque type de véhicule.",
  },
  {
    icon: "ti-award",
    color: "coral",
    title: "Grandes marques disponibles",
    desc: "Michelin, Bridgestone, Continental, Pirelli, Hankook et bien d'autres.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="why-section">
      <h2 className="why-title">Pourquoi nous choisir&nbsp;?</h2>
      <div className="why-grid">
        {services.map((s, i) => (
          <div className="why-card" key={i}>
            <div className={`why-icon why-icon--${s.color}`} aria-hidden="true">
              <i className={`ti ${s.icon}`} />
            </div>
            <div>
              <p className="why-card-title">{s.title}</p>
              <p className="why-card-desc">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
