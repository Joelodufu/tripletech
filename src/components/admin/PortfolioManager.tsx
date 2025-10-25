import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Card } from "../ui/card";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner@2.0.3";

interface PortfolioItem {
  _id?: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  tags: string[];
  url: string;
  order: number;
}

interface PortfolioManagerProps {
  accessToken: string;
}

// Get API base URL from environment variable (use relative /api by default for dev proxy)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export function PortfolioManager({ accessToken }: PortfolioManagerProps) {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [cloudinaryConfig, setCloudinaryConfig] = useState<{
    cloudName: string;
    uploadPreset: string;
  } | null>(null);

  useEffect(() => {
    fetchCloudinaryConfig();
    fetchPortfolio();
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

  const fetchPortfolio = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio`);
      const data = await response.json();
      setPortfolio(data.portfolio || []);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      toast.error("Failed to load portfolio items");
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    const newItem: PortfolioItem = {
      title: "",
      description: "",
      images: [],
      category: "Electrical",
      tags: [],
      url: "",
      order: portfolio.length
    };
    setPortfolio([...portfolio, newItem]);
  };

  const handleUpdateItem = (
    index: number,
    field: keyof PortfolioItem,
    value: any
  ) => {
    setPortfolio(
      portfolio.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveItem = async (index: number) => {
    const item = portfolio[index];

    // If item has _id, delete from backend
    if (item._id) {
      try {
        const response = await fetch(`${API_BASE_URL}/portfolio/${item._id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        });
        if (!response.ok) {
          throw new Error("Failed to delete item");
        }

        toast.success("Portfolio item deleted");
      } catch (error) {
        console.error("Error deleting item:", error);
        toast.error("Failed to delete item");
        return;
      }
    }

    // Remove from local state
    setPortfolio(portfolio.filter((_, i) => i !== index));
  };

  const handleImageUpload = async (index: number, file: File) => {
    if (!cloudinaryConfig) {
      toast.error("Cloudinary not configured. Please set up in Settings.");
      return;
    }

    const tempId = `uploading-${index}`;
    setUploadingId(tempId);

    try {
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

      // Step 2: Add image URL to the item's images array
      const currentItem = portfolio[index];
      const updatedImages = [...(currentItem.images || []), imageUrl];
      handleUpdateItem(index, "images", updatedImages);

      toast.success("Image uploaded successfully");
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error(error.message || "Failed to upload image");
    } finally {
      setUploadingId(null);
    }
  };

  const handleRemoveImage = (itemIndex: number, imageIndex: number) => {
    const currentItem = portfolio[itemIndex];
    const updatedImages = currentItem.images.filter((_, i) => i !== imageIndex);
    handleUpdateItem(itemIndex, "images", updatedImages);
  };

  const handleSaveItem = async (index: number) => {
    const item = portfolio[index];

    if (!item.title) {
      toast.error("Please add a title");
      return;
    }

    setSaving(true);
    try {
      // If item has _id, it exists in DB, otherwise create new
      if (item._id) {
        // Update existing - for now we'll use bulk update
        await handleSaveAll();
      } else {
        // Create new item
        const response = await fetch(`${API_BASE_URL}/portfolio/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`
          },
          body: JSON.stringify(item)
        });

        if (!response.ok) {
          throw new Error("Failed to save portfolio item");
        }

        const data = await response.json();

        // Update local state with the saved item (including _id)
        setPortfolio(portfolio.map((p, i) => (i === index ? data.item : p)));

        toast.success("Portfolio item saved successfully");
      }
    } catch (error) {
      console.error("Error saving portfolio item:", error);
      toast.error("Failed to save portfolio item");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/portfolio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ portfolio })
      });

      if (!response.ok) {
        throw new Error("Failed to save portfolio");
      }

      toast.success("Portfolio saved successfully");

      // Refresh to get updated data with IDs
      await fetchPortfolio();
    } catch (error) {
      console.error("Error saving portfolio:", error);
      toast.error("Failed to save portfolio");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading portfolio...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl text-blue-900">Portfolio Management</h2>
        <Button
          onClick={handleAddItem}
          className="bg-blue-900 hover:bg-blue-800"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Portfolio Item
        </Button>
      </div>

      <div className="space-y-4">
        {portfolio.map((item, index) => (
          <Card key={item._id || index} className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2">Title</label>
                  <Input
                    value={item.title}
                    onChange={(e) =>
                      handleUpdateItem(index, "title", e.target.value)
                    }
                    placeholder="Project title"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">Category</label>
                  <Input
                    value={item.category}
                    onChange={(e) =>
                      handleUpdateItem(index, "category", e.target.value)
                    }
                    placeholder="e.g., Electrical, Solar, Surveillance"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Tags (comma-separated)
                  </label>
                  <Input
                    value={item.tags.join(", ")}
                    onChange={(e) =>
                      handleUpdateItem(
                        index,
                        "tags",
                        e.target.value.split(",").map((t) => t.trim())
                      )
                    }
                    placeholder="e.g., residential, commercial, industrial"
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">
                    Project URL (optional)
                  </label>
                  <Input
                    value={item.url}
                    onChange={(e) =>
                      handleUpdateItem(index, "url", e.target.value)
                    }
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm mb-2">Description</label>
                  <Textarea
                    value={item.description}
                    onChange={(e) =>
                      handleUpdateItem(index, "description", e.target.value)
                    }
                    placeholder="Project description"
                    rows={4}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleSaveItem(index)}
                    disabled={saving}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {saving ? "Saving..." : "Save Item"}
                  </Button>
                  <Button
                    onClick={() => handleRemoveItem(index)}
                    variant="destructive"
                    className="flex-1"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2">Project Images</label>

                {/* Upload new image */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center mb-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(index, file);
                    }}
                    className="hidden"
                    id={`upload-${index}`}
                    disabled={
                      uploadingId === `uploading-${index}` || !cloudinaryConfig
                    }
                  />
                  <label
                    htmlFor={`upload-${index}`}
                    className="cursor-pointer text-gray-500 flex items-center justify-center gap-2"
                  >
                    {uploadingId === `uploading-${index}` ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Add Image
                      </>
                    )}
                  </label>
                </div>

                {/* Display uploaded images */}
                <div className="grid grid-cols-2 gap-2">
                  {item.images &&
                    item.images.map((image, imgIndex) => (
                      <div key={imgIndex} className="relative group">
                        <img
                          src={image}
                          alt={`${item.title} ${imgIndex + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <Button
                          onClick={() => handleRemoveImage(index, imgIndex)}
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                </div>

                {(!item.images || item.images.length === 0) && (
                  <p className="text-center text-gray-400 text-sm mt-4">
                    No images uploaded yet
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {portfolio.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No portfolio items yet. Click "Add Portfolio Item" to get started.
        </div>
      )}

      {portfolio.length > 0 && (
        <Button
          onClick={handleSaveAll}
          disabled={saving}
          className="w-full bg-red-600 hover:bg-red-700"
        >
          {saving ? "Saving All..." : "Save All Changes"}
        </Button>
      )}
    </div>
  );
}
