import BnchHero from "./Bnchhero";
import Navbar from "./Navbar";
import Pneus from "./Pneus";
import WhyChooseUs from "./WhyChooseUs";
import { WheelIconContext } from "../App";
import { useCallback, useContext } from "react";
import { Outlet } from 'react-router-dom'
import Footer from "./Footer";
export default function Page2(){


const WheelIcon=useContext(WheelIconContext);
  

return(
    <>

   <BnchHero WheelIcon={WheelIcon} />
   <Pneus  />
   <WhyChooseUs />
   <Footer />
    <Outlet />
</>
);






}