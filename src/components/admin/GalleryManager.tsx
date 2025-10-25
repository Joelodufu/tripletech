import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Upload, X, Loader2, Edit2, Save } from "lucide-react";

interface GalleryManagerProps {
  accessToken: string;
}

// Get API base URL from environment variable (use relative /api by default for dev proxy)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

interface GalleryImage {
  _id: string;
  url: string;
  title: string;
  description: string;
  category: string;
  order: number;
  createdAt: string;
}

export function GalleryManager({ accessToken }: GalleryManagerProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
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
      const response = await fetch(`${API_BASE_URL}/gallery`);
      const data = await response.json();
      setImages(data.images || []);
    } catch (error) {
      console.error("Error fetching gallery images:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!cloudinaryConfig) {
      setMessage("Cloudinary not configured. Please set up in Settings.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      // Step 1: Upload directly to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      // Trim values to avoid accidental spaces stored in settings
      const uploadPreset = cloudinaryConfig.uploadPreset?.trim();
      const cloudName = cloudinaryConfig.cloudName?.trim();
      formData.append("upload_preset", uploadPreset || "");

      // Upload to Cloudinary using unsigned upload endpoint. URL-encode cloud name.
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
      const saveResponse = await fetch(`${API_BASE_URL}/gallery/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          url: imageUrl,
          title: "",
          description: "",
          category: ""
        })
      });

      if (!saveResponse.ok) {
        throw new Error("Failed to save image to database");
      }

      const savedData = await saveResponse.json();

      // Update local state
      setImages([...images, savedData.image]);
      setMessage("Image uploaded successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (error: any) {
      console.error("Upload error:", error);
      setMessage(error.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateImage = (
    imageId: string,
    field: keyof GalleryImage,
    value: string
  ) => {
    setImages(
      images.map((img) =>
        img._id === imageId ? { ...img, [field]: value } : img
      )
    );
  };

  const handleSaveImage = async (imageId: string) => {
    const imageToUpdate = images.find((img) => img._id === imageId);
    if (!imageToUpdate) return;

    try {
      const response = await fetch(`${API_BASE_URL}/gallery/${imageId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(imageToUpdate)
      });

      if (!response.ok) {
        throw new Error("Failed to update image");
      }

      setMessage("Image updated successfully!");
      setTimeout(() => setMessage(""), 3000);
      setEditingId(null);
    } catch (error) {
      console.error("Error updating image:", error);
      setMessage("Failed to update image");
    }
  };

  const handleRemoveImage = async (imageId: string, index: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/gallery/${imageId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to remove image");
      }

      // Update local state
      const newImages = images.filter((_, i) => i !== index);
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
      <h2 className="text-2xl text-blue-900 mb-6">Gallery Images</h2>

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
        <label htmlFor="gallery-upload" className="cursor-pointer">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
            {uploading ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-blue-900" />
                <span className="text-gray-600">Uploading...</span>
              </div>
            ) : (
              <>
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">Click to upload gallery image</p>
                <p className="text-sm text-gray-400 mt-2">
                  PNG, JPG up to 10MB
                </p>
              </>
            )}
          </div>
        </label>
        <Input
          id="gallery-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileUpload}
          disabled={uploading || !cloudinaryConfig}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {images.map((image, index) => (
          <Card
            key={image._id || index}
            className="relative group overflow-hidden"
          >
            {editingId === image._id ? (
              <div className="p-4">
                <Input
                  value={image.title}
                  onChange={(e) =>
                    handleUpdateImage(image._id, "title", e.target.value)
                  }
                  placeholder="Image title"
                  className="mb-2"
                />
                <Textarea
                  value={image.description}
                  onChange={(e) =>
                    handleUpdateImage(image._id, "description", e.target.value)
                  }
                  placeholder="Image description"
                  className="mb-2"
                />
                <Input
                  value={image.category}
                  onChange={(e) =>
                    handleUpdateImage(image._id, "category", e.target.value)
                  }
                  placeholder="Image category"
                  className="mb-4"
                />
                <div className="flex justify-end gap-2">
                  <Button size="sm" onClick={() => handleSaveImage(image._id)}>
                    <Save className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="aspect-square">
                  <img
                    src={image.url}
                    alt={image.title || `Gallery ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold truncate mb-1">
                    {image.title || "Untitled"}
                  </h3>
                  {image.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {image.description}
                    </p>
                  )}
                  {image.category && (
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {image.category}
                    </span>
                  )}
                </div>
                <div className="absolute top-2 right-2 flex gap-2">
                  <button
                    onClick={() => setEditingId(image._id)}
                    className="bg-blue-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemoveImage(image._id, index)}
                    className="bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </Card>
        ))}
      </div>

      {images.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No gallery images uploaded yet. Upload your first image above.
        </p>
      )}
    </Card>
  );
}
