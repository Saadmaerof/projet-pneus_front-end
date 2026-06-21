import BnchHero from "./Bnchhero";
import { Outlet } from 'react-router-dom'
import Navbar from "./Navbar";
import View from "./View";
import WhyChooseUs from "./WhyChooseUs";
import Footer from "./Footer";
import { WheelIconContext } from "../App";
import { useCallback, useContext } from "react";

export default function Page1(){


const WheelIcon=useContext(WheelIconContext);
  

return(
    <>

   <BnchHero WheelIcon={WheelIcon} />
   <View />
   <WhyChooseUs />
   <Footer />
   <Outlet />
</>
);






}