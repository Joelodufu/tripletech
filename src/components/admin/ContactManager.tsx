import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";

interface ContactManagerProps {
  accessToken: string;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
// ...
fetch(`${API_BASE_URL}/gallery`)
export function ContactManager({ accessToken }: ContactManagerProps) {
  const [contact, setContact] = useState({
    address:
      "3&4 Kurudu Junction, Opposite Kurudu Mosque, Karshi Road, Abuja, FCT",
    phone: "",
    email: "",
    socialMedia: {
      facebook: "",
      instagram: "",
      twitter: "",
      linkedin: "",
    },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchContact();
  }, []);

  const fetchContact = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`);
      const data = await response.json();
      if (data.contact && Object.keys(data.contact).length > 0) {
        setContact({
          ...contact,
          ...data.contact,
          socialMedia: data.contact.socialMedia || contact.socialMedia,
        });
      }
    } catch (error) {
      console.error("Error fetching contact info:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(contact),
      });

      if (!response.ok) {
        throw new Error("Failed to save contact info");
      }

      setMessage("Contact information saved successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Error saving contact info:", error);
      setMessage("Failed to save contact information");
    } finally {
      setSaving(false);
    }
  };

  const handleSocialMediaChange = (platform: string, value: string) => {
    setContact({
      ...contact,
      socialMedia: {
        ...contact.socialMedia,
        [platform]: value,
      },
    });
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl text-blue-900 mb-6">Contact Information</h2>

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

      <div className="space-y-6 max-w-2xl">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Address
          </label>
          <Textarea
            value={contact.address}
            onChange={(e) =>
              setContact({ ...contact, address: e.target.value })
            }
            rows={3}
            placeholder="Business address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Phone
          </label>
          <Input
            type="tel"
            value={contact.phone}
            onChange={(e) => setContact({ ...contact, phone: e.target.value })}
            placeholder="Phone number (e.g., +234 xxx xxx xxxx)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Email
          </label>
          <Input
            type="email"
            value={contact.email}
            onChange={(e) => setContact({ ...contact, email: e.target.value })}
            placeholder="Email address"
          />
        </div>

        <div className="border-t pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Social Media Links
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2 text-gray-700">
                Facebook
              </label>
              <Input
                type="url"
                value={contact.socialMedia.facebook}
                onChange={(e) =>
                  handleSocialMediaChange("facebook", e.target.value)
                }
                placeholder="https://facebook.com/your-page"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-700">
                Instagram
              </label>
              <Input
                type="url"
                value={contact.socialMedia.instagram}
                onChange={(e) =>
                  handleSocialMediaChange("instagram", e.target.value)
                }
                placeholder="https://instagram.com/your-profile"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-700">
                Twitter
              </label>
              <Input
                type="url"
                value={contact.socialMedia.twitter}
                onChange={(e) =>
                  handleSocialMediaChange("twitter", e.target.value)
                }
                placeholder="https://twitter.com/your-handle"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-700">
                LinkedIn
              </label>
              <Input
                type="url"
                value={contact.socialMedia.linkedin}
                onChange={(e) =>
                  handleSocialMediaChange("linkedin", e.target.value)
                }
                placeholder="https://linkedin.com/company/your-company"
              />
            </div>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-red-600 hover:bg-red-700"
        >
          {saving ? "Saving..." : "Save Contact Information"}
        </Button>
      </div>
    </Card>
  );
}
