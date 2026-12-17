import React from "react";
import HomeBanner from "./pages/HomeBanner";
import Services from "./pages/Services";
import AIServices from "./pages/AIServices";
import AITools from "./pages/AITools";
import OurProducts from "./pages/OurProducts";
import TechStack from "./pages/TechStack";
import VideoSection from "./pages/VideoSection";
import OurPortfolio from "./pages/OurPortfolio";
import OurClients from "./pages/OurClients";
import Insights from "./pages/Insights";
import GlobalOfc from "./pages/GlobalOfc";

const HomeBannerPage = () => {
  return (
    <>
      <HomeBanner />
      <Services />
      <AIServices />
      <AITools />
      <OurProducts />
      <TechStack />
      <VideoSection />
      <OurPortfolio />
      <OurClients />
      <Insights />
      <GlobalOfc />
    </>
  );
};

export default HomeBannerPage;
