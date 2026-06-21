import BnchHero from "./Bnchhero";
import Pneusbayfiltre from "./Pneusbayfiltre";
import WhyChooseUs from "./WhyChooseUs";
import { WheelIconContext } from "../App";
import { useCallback, useContext } from "react";
import Footer from "./Footer";

export default function Page2(){


const WheelIcon=useContext(WheelIconContext);
  

return(
    <>

   <BnchHero WheelIcon={WheelIcon} />
   <Pneusbayfiltre  />
   <WhyChooseUs />
  <Footer />
</>
);






}