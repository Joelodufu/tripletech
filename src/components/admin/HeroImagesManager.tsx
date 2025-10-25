import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Upload, X, Loader2 } from "lucide-react";

interface HeroImage {
  _id: string;
  url: string;
  title: string;
  subtitle: string;
  order: number;
}

interface HeroImagesManagerProps {
  accessToken: string;
}

interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
}

declare global {
  interface Window {
    env: {
      VITE_API_BASE_URL?: string;
    };
  }
}

// Get API base URL from environment variable (use relative /api by default for dev proxy)
const API_BASE_URL = window?.env?.VITE_API_BASE_URL || "/api";

export function HeroImagesManager({ accessToken }: HeroImagesManagerProps) {
  const [images, setImages] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [cloudinaryConfig, setCloudinaryConfig] = useState<{
    cloudName: string;
    uploadPreset: string;
  } | null>(null);

  useEffect(() => {
    fetchCloudinaryConfig();
    fetchImages();
  }, []);

  const fetchCloudinaryConfig = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/cloudinary-config`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCloudinaryConfig(data);
      }
    } catch (error) {
      console.error("Error fetching Cloudinary config:", error);
    }
  };

  const fetchImages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hero-images`);
      const data = await response.json();
      setImages(data.images || []);
    } catch (error) {
      console.error("Error fetching hero images:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (!cloudinaryConfig) {
      setMessage("Cloudinary not configured. Please set up in Settings.");
      return;
    }

    setUploading(true);
    setMessage("");

    const uploadPromises = Array.from(files || []).map(async (file) => {
      // Step 1: Upload directly to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      const uploadPreset = cloudinaryConfig.uploadPreset?.trim();
      const cloudName = cloudinaryConfig.cloudName?.trim();
      formData.append("upload_preset", uploadPreset || "");

      const cloudinaryResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(
          cloudName
        )}/image/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      if (!cloudinaryResponse.ok) {
        throw new Error("Failed to upload to Cloudinary");
      }

      const cloudinaryData = await cloudinaryResponse.json();
      const imageUrl = cloudinaryData.secure_url;

      // Step 2: Save the URL to your database
      const saveResponse = await fetch(`${API_BASE_URL}/hero-images/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          url: imageUrl,
          title: "",
          subtitle: "",
          order: images.length
        })
      });

      if (!saveResponse.ok) {
        throw new Error("Failed to save image to database");
      }

      const savedData = await saveResponse.json();
      return savedData.image;
    });

    try {
      const uploadedImages = await Promise.all(uploadPromises);
      setImages([...images, ...uploadedImages]);
      setMessage(`Successfully uploaded ${uploadedImages.length} images!`);
      setTimeout(() => setMessage(""), 3000);
    } catch (error: any) {
      console.error("Upload error:", error);
      setMessage(error.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = async (imageId: string, index: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/hero-images/${imageId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to remove image");
      }

      // Update local state
      const newImages = images.filter((_: HeroImage, i: number) => i !== index);
      setImages(newImages);
      setMessage("Image removed successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Error removing image:", error);
      setMessage("Failed to remove image");
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl text-blue-900 mb-6">Hero Slider Images</h2>

      {message && (
        <div
          className={`mb-4 px-4 py-3 rounded ${
            message.includes("success")
              ? "bg-green-100 border border-green-400 text-green-700"
              : "bg-red-100 border border-red-400 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <div className="mb-6">
        <label htmlFor="hero-upload" className="cursor-pointer">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
            {uploading ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-blue-900" />
                <span className="text-gray-600">Uploading...</span>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Click to upload hero image</p>
                <p className="text-sm text-gray-400 mt-2">
                  PNG, JPG up to 10MB
                </p>
              </>
            )}
          </div>
        </label>
        <Input
          id="hero-upload"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileUpload}
          disabled={uploading || !cloudinaryConfig}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {images.map((image, index) => (
          <div key={image._id || index} className="relative group">
            <img
              src={image.url}
              alt={image.title || `Hero ${index + 1}`}
              className="w-full h-48 object-cover rounded-lg"
            />
            <button
              onClick={() => handleRemoveImage(image._id, index)}
              className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              title="Remove image"
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {images.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No hero images uploaded yet. Upload your first image above.
        </p>
      )}
    </Card>
  );
}
