import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Alert, AlertDescription } from "../ui/alert";
import { Info } from "lucide-react";

interface SettingsManagerProps {
  accessToken: string;
}

// Get API base URL from environment variable (use relative /api by default for dev proxy)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export function SettingsManager({ accessToken }: SettingsManagerProps) {
  const [settings, setSettings] = useState({
    cloudinaryCloudName: "",
    cloudinaryUploadPreset: "",
    cloudinaryApiKey: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/settings`, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      const data = await response.json();
      if (data.settings && Object.keys(data.settings).length > 0) {
        setSettings({ ...settings, ...data.settings });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");

    try {
      // Trim values before saving to avoid leading/trailing spaces (which break Cloudinary URLs)
      const payload = {
        cloudinaryCloudName: settings.cloudinaryCloudName?.trim(),
        cloudinaryUploadPreset: settings.cloudinaryUploadPreset?.trim(),
        cloudinaryApiKey: settings.cloudinaryApiKey?.trim()
      };

      const response = await fetch(`${API_BASE_URL}/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      setMessage("Settings saved successfully! You can now upload images.");
      setTimeout(() => setMessage(""), 3000);
      // update local settings with trimmed values
      setSettings({ ...settings, ...payload });
    } catch (error) {
      console.error("Error saving settings:", error);
      setMessage("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl text-blue-900 mb-6">Cloudinary Settings</h2>

      <Alert className="mb-6">
        <Info className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-2">
            <p className="font-medium">
              Configure Cloudinary for image uploads:
            </p>
            <ol className="list-decimal list-inside space-y-1 ml-2 text-sm">
              <li>
                Sign up for a free account at{" "}
                <a
                  href="https://cloudinary.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  cloudinary.com
                </a>
              </li>
              <li>
                Go to <strong>Settings → Upload</strong> in your Cloudinary
                dashboard
              </li>
              <li>
                Create an <strong>unsigned upload preset</strong> (or use the
                default "ml_default")
              </li>
              <li>
                Find your <strong>Cloud Name</strong> in the dashboard home page
              </li>
              <li>Enter the values below and click Save</li>
            </ol>
          </div>
        </AlertDescription>
      </Alert>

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

      <div className="space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Cloudinary Cloud Name *
          </label>
          <Input
            type="text"
            value={settings.cloudinaryCloudName}
            onChange={(e) =>
              setSettings({ ...settings, cloudinaryCloudName: e.target.value })
            }
            placeholder="your-cloud-name"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Found on your Cloudinary Dashboard (e.g., "demo-account")
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Upload Preset *
          </label>
          <Input
            type="text"
            value={settings.cloudinaryUploadPreset}
            onChange={(e) =>
              setSettings({
                ...settings,
                cloudinaryUploadPreset: e.target.value
              })
            }
            placeholder="ml_default"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Create an <strong>unsigned</strong> upload preset in Settings →
            Upload → Upload presets
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            API Key (Optional)
          </label>
          <Input
            type="text"
            value={settings.cloudinaryApiKey}
            onChange={(e) =>
              setSettings({ ...settings, cloudinaryApiKey: e.target.value })
            }
            placeholder="123456789012345"
          />
          <p className="text-xs text-gray-500 mt-1">
            Optional: Only needed for advanced features
          </p>
        </div>

        <div className="pt-2">
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Test Cloudinary Upload
          </label>
          <div className="flex gap-2">
            <Button
              onClick={async () => {
                setTestResult(null);
                // run test upload
                if (
                  !settings.cloudinaryCloudName ||
                  !settings.cloudinaryUploadPreset
                ) {
                  setTestResult("Missing Cloud Name or Upload Preset");
                  return;
                }
                setTesting(true);
                try {
                  // create a tiny 1x1 PNG blob
                  const canvas = document.createElement("canvas");
                  canvas.width = 1;
                  canvas.height = 1;
                  const ctx = canvas.getContext("2d");
                  if (ctx) {
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, 1, 1);
                  }
                  const blob: Blob | null = await new Promise((resolve) =>
                    canvas.toBlob((b) => resolve(b), "image/png")
                  );

                  if (!blob) {
                    throw new Error("Failed to create test image");
                  }

                  const formData = new FormData();
                  formData.append("file", blob, "test.png");
                  formData.append(
                    "upload_preset",
                    settings.cloudinaryUploadPreset
                  );

                  const res = await fetch(
                    `https://api.cloudinary.com/v1_1/${settings.cloudinaryCloudName}/image/upload`,
                    {
                      method: "POST",
                      body: formData
                    }
                  );

                  if (!res.ok) {
                    const errText = await res.text();
                    throw new Error(`Cloudinary upload failed: ${errText}`);
                  }

                  const data = await res.json();
                  setTestResult(
                    data.secure_url || "Upload succeeded (no URL returned)"
                  );
                } catch (err: any) {
                  console.error("Test upload error:", err);
                  setTestResult(err?.message || "Test upload failed");
                } finally {
                  setTesting(false);
                }
              }}
              disabled={
                !settings.cloudinaryCloudName ||
                !settings.cloudinaryUploadPreset ||
                testing
              }
              className="bg-blue-600 hover:bg-blue-700"
            >
              {testing ? "Testing..." : "Run Test Upload"}
            </Button>

            {testResult && (
              <div className="flex-1 pl-2">
                <div className="text-sm">
                  {testResult.startsWith("http") ? (
                    <a
                      href={testResult}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 underline"
                    >
                      Test upload succeeded — open image
                    </a>
                  ) : (
                    <span className="text-amber-700">{testResult}</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={
            saving ||
            !settings.cloudinaryCloudName ||
            !settings.cloudinaryUploadPreset
          }
          className="w-full bg-red-600 hover:bg-red-700"
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>

        {(!settings.cloudinaryCloudName ||
          !settings.cloudinaryUploadPreset) && (
          <p className="text-sm text-amber-600 text-center">
            ⚠️ Both Cloud Name and Upload Preset are required to enable image
            uploads
          </p>
        )}
      </div>
    </Card>
  );
}
