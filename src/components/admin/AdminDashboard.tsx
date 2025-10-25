import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";
import { HeroImagesManager } from "./HeroImagesManager";
import { GalleryManager } from "./GalleryManager";
import { ContactManager } from "./ContactManager";
import { SettingsManager } from "./SettingsManager";
import { PortfolioManager } from "./PortfolioManager";
import { MessagesManager } from "./MessagesManager";
import logo from "figma:asset/c5d1d92c8bc78f0833e7681fe08345760eeade88.png";

interface AdminDashboardProps {
  accessToken: string;
  onLogout: () => void;
}

export function AdminDashboard({ accessToken, onLogout }: AdminDashboardProps) {
  const handleLogout = () => {
    // Clear token from localStorage
    localStorage.removeItem("admin_token");
    // Call parent logout handler
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={logo}
                alt="Tr3ple-Tech Logo"
                className="h-12 w-12 object-contain"
              />
              <div>
                <div className="text-xl text-blue-900">Tr3ple-Tech Admin</div>
                <div className="text-xs text-gray-600">Content Management</div>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="hero" className="w-full">
          <TabsList className="grid w-full grid-cols-6 mb-8">
            <TabsTrigger value="hero">Hero</TabsTrigger>
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="hero">
            <HeroImagesManager accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="portfolio">
            <PortfolioManager accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="gallery">
            <GalleryManager accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="messages">
            <MessagesManager accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="contact">
            <ContactManager accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsManager accessToken={accessToken} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
