import { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { HeroSlider } from "./components/HeroSlider";
import { AboutSection } from "./components/AboutSection";
import { ServicesSection } from "./components/ServicesSection";
import { PortfolioSection } from "./components/PortfolioSection";
import { GallerySection } from "./components/GallerySection";
import { ContactSection } from "./components/ContactSection";
import { Footer } from "./components/Footer";
import { AdminLogin } from "./components/admin/AdminLogin";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { Toaster } from "./components/ui/sonner";

// Use relative API base so the Vite dev proxy can forward requests to the backend.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export default function App() {
  const [view, setView] = useState<"public" | "admin" | "admin-dashboard">(
    "public"
  );
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [heroImages, setHeroImages] = useState<any[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [contactInfo, setContactInfo] = useState<any>({});

  useEffect(() => {
    // Check if user is already logged in
    checkAuth();

    // Fetch public data
    fetchPublicData();
  }, []);

  const checkAuth = () => {
    // Check localStorage for existing token
    const token = localStorage.getItem("admin_token");
    if (token) {
      setAccessToken(token);
    }
  };

  const fetchPublicData = async () => {
    try {
      // Fetch hero images
      const heroResponse = await fetch(`${API_BASE_URL}/hero-images`);
      const heroData = await heroResponse.json();
      setHeroImages(heroData.images || []);

      // Fetch portfolio items
      const portfolioResponse = await fetch(`${API_BASE_URL}/portfolio`);
      const portfolioData = await portfolioResponse.json();
      setPortfolioItems(portfolioData.portfolio || []);

      // Fetch gallery images
      const galleryResponse = await fetch(`${API_BASE_URL}/gallery`);
      const galleryData = await galleryResponse.json();
      setGalleryImages(galleryData.images || []);

      // Fetch contact info
      const contactResponse = await fetch(`${API_BASE_URL}/contact`);
      const contactData = await contactResponse.json();
      setContactInfo(contactData.contact || {});
    } catch (error) {
      console.error("Error fetching public data:", error);
    }
  };

  const handleLogin = (token: string) => {
    // persist token (AdminLogin also sets it, but keep consistent here)
    localStorage.setItem("admin_token", token);
    setAccessToken(token);
    setView("admin-dashboard");
  };

  const handleLogout = () => {
    // clear persisted token
    localStorage.removeItem("admin_token");
    setAccessToken(null);
    setView("public");
  };

  const handleAdminClick = () => {
    if (accessToken) {
      setView("admin-dashboard");
    } else {
      setView("admin");
    }
  };

  // Admin login view
  if (view === "admin" && !accessToken) {
    return (
      <>
        <AdminLogin onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  // Admin dashboard view
  if (view === "admin-dashboard" && accessToken) {
    return (
      <>
        <AdminDashboard accessToken={accessToken} onLogout={handleLogout} />
        <Toaster />
      </>
    );
  }

  // Public website view
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <div id="hero">
          <HeroSlider images={heroImages} />
        </div>
        <AboutSection />
        <ServicesSection />
        {portfolioItems.length > 0 && (
          <PortfolioSection items={portfolioItems} />
        )}
        {galleryImages.length > 0 && <GallerySection images={galleryImages} />}
        <ContactSection contactInfo={contactInfo} />
      </main>
      <Footer onAdminClick={handleAdminClick} />
      <Toaster />
    </div>
  );
}
