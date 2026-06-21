import { use, useCallback, useContext, useState } from "react";
import { useEffect } from "react";
import Pneucard from "./Pneucard";
import "./Pneucard.css";
import { PanierContext } from "../App";
import {TotalItemsContext} from "../App";

export default function Listpneus({ pneus }) {

  const {cart, setCart}=useContext(PanierContext);
const { totalItems,setTotalItems} = useContext(TotalItemsContext);


  const [toast, setToast] = useState(null);
const handleAddToCart = ({ pneu, qty }) => {
  setCart((prev) => {
    const existing = prev.find((i) => i.pneu.id === pneu.id); // ← i.pneu.id
    if (existing) {
      return prev.map((i) =>
        i.pneu.id === pneu.id ? { ...i, qty: i.qty + qty } : i // ← i.pneu.id
      );
    }
    return [...prev, { pneu, qty }]; // ← { pneu, qty }
  });
  setToast(`${qty} × ${pneu.marque} ${pneu.modele} ajouté${qty > 1 ? "s" : ""}`);
  setTimeout(() => setToast(null), 1200);
};

  useEffect(() => {
  const totalItem = cart.reduce((sum, i) => sum + i.qty, 0);
  setTotalItems(totalItem);
}, [cart, setTotalItems]);

  return (
    <div>
    
      {/* Toast notification */}
    {toast && (
  <div className="pneu-toast-container">
    <div className="pneu-toast success">
      <div className="pneu-toast-icon">
        <i className="ti ti-check" aria-hidden="true"></i>
      </div>
      <div className="pneu-toast-content">
        <p className="pneu-toast-message">{toast}</p>
      </div>
    </div>
  </div>
)}
      {/* Grid */}
      <div className="pneu-grid">
        {pneus.map((pneu) => (
          <Pneucard key={pneu.id} pneu={pneu} onAddToCart={handleAddToCart} />
        ))}
      </div>
    </div>
  );
}