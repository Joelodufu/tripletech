import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2.39.3";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use("*", cors());
app.use("*", logger(console.log));

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// Auth middleware
async function requireAuth(authHeader: string | null) {
  if (!authHeader) {
    return null;
  }
  const accessToken = authHeader.split(" ")[1];
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return null;
  }
  return user;
}

// Create admin user (first time setup)
app.post("/api/admin/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role: "admin" },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.log(`Error creating admin user: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log(`Error in admin signup: ${error}`);
    return c.json({ error: "Failed to create admin user" }, 500);
  }
});

// Admin login (handled by Supabase on client side, but this endpoint can verify)
app.post("/api/admin/verify", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  return c.json({ success: true, user });
});

// Get settings (Cloudinary config)
app.get("/api/settings", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const settings = await kv.get("admin_settings");
    return c.json({ settings: settings || {} });
  } catch (error) {
    console.log(`Error fetching settings: ${error}`);
    return c.json({ error: "Failed to fetch settings" }, 500);
  }
});

// Update settings
app.post("/api/settings", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const settings = await c.req.json();
    await kv.set("admin_settings", settings);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error updating settings: ${error}`);
    return c.json({ error: "Failed to update settings" }, 500);
  }
});

// Get hero images
app.get("/api/hero-images", async (c) => {
  try {
    const images = await kv.get("hero_images");
    return c.json({ images: images || [] });
  } catch (error) {
    console.log(`Error fetching hero images: ${error}`);
    return c.json({ error: "Failed to fetch hero images" }, 500);
  }
});

// Update hero images
app.post("/api/hero-images", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const { images } = await c.req.json();
    await kv.set("hero_images", images);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error updating hero images: ${error}`);
    return c.json({ error: "Failed to update hero images" }, 500);
  }
});

// Get gallery images
app.get("/api/gallery", async (c) => {
  try {
    const images = await kv.get("gallery_images");
    return c.json({ images: images || [] });
  } catch (error) {
    console.log(`Error fetching gallery images: ${error}`);
    return c.json({ error: "Failed to fetch gallery images" }, 500);
  }
});

// Update gallery images
app.post("/api/gallery", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const { images } = await c.req.json();
    await kv.set("gallery_images", images);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error updating gallery images: ${error}`);
    return c.json({ error: "Failed to update gallery images" }, 500);
  }
});

// Get contact info
app.get("/api/contact", async (c) => {
  try {
    const contact = await kv.get("contact_info");
    return c.json({ contact: contact || {} });
  } catch (error) {
    console.log(`Error fetching contact info: ${error}`);
    return c.json({ error: "Failed to fetch contact info" }, 500);
  }
});

// Update contact info
app.post("/api/contact", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const contact = await c.req.json();
    await kv.set("contact_info", contact);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error updating contact info: ${error}`);
    return c.json({ error: "Failed to update contact info" }, 500);
  }
});

// Upload to Cloudinary
app.post("/api/upload", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const { file, type } = await c.req.json();
    const settings = await kv.get("admin_settings");

    if (!settings?.cloudinaryCloudName || !settings?.cloudinaryUploadPreset) {
      return c.json(
        { error: "Cloudinary not configured. Please set up in Settings." },
        400
      );
    }

    // Upload to Cloudinary using their unsigned upload API
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", settings.cloudinaryUploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${settings.cloudinaryCloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.log(`Cloudinary upload error: ${errorText}`);
      return c.json({ error: "Failed to upload to Cloudinary" }, 500);
    }

    const result = await response.json();
    return c.json({ url: result.secure_url });
  } catch (error) {
    console.log(`Error uploading to Cloudinary: ${error}`);
    return c.json({ error: "Failed to upload image" }, 500);
  }
});

// Get portfolio items
app.get("/api/portfolio", async (c) => {
  try {
    const portfolio = await kv.get("portfolio_items");
    return c.json({ portfolio: portfolio || [] });
  } catch (error) {
    console.log(`Error fetching portfolio items: ${error}`);
    return c.json({ error: "Failed to fetch portfolio items" }, 500);
  }
});

// Update portfolio items
app.post("/api/portfolio", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const { portfolio } = await c.req.json();
    await kv.set("portfolio_items", portfolio);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error updating portfolio items: ${error}`);
    return c.json({ error: "Failed to update portfolio items" }, 500);
  }
});

// Submit contact message
app.post("/api/messages", async (c) => {
  try {
    const { name, email, phone, message } = await c.req.json();

    // Get existing messages
    const messages = (await kv.get("contact_messages")) || [];

    // Add new message
    const newMessage = {
      id: Date.now().toString(),
      name,
      email,
      phone,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };

    messages.unshift(newMessage);

    // Save messages
    await kv.set("contact_messages", messages);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error submitting contact message: ${error}`);
    return c.json({ error: "Failed to submit message" }, 500);
  }
});

// Get contact messages (admin only)
app.get("/api/messages", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const messages = await kv.get("contact_messages");
    return c.json({ messages: messages || [] });
  } catch (error) {
    console.log(`Error fetching messages: ${error}`);
    return c.json({ error: "Failed to fetch messages" }, 500);
  }
});

// Mark message as read
app.post("/api/messages/:id/read", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const messageId = c.req.param("id");
    const messages = (await kv.get("contact_messages")) || [];

    const updatedMessages = messages.map((msg: any) =>
      msg.id === messageId ? { ...msg, read: true } : msg
    );

    await kv.set("contact_messages", updatedMessages);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error marking message as read: ${error}`);
    return c.json({ error: "Failed to update message" }, 500);
  }
});

// Delete message
app.delete("/api/messages/:id", async (c) => {
  const user = await requireAuth(c.req.header("Authorization"));
  if (!user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  try {
    const messageId = c.req.param("id");
    const messages = (await kv.get("contact_messages")) || [];

    const updatedMessages = messages.filter((msg: any) => msg.id !== messageId);

    await kv.set("contact_messages", updatedMessages);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting message: ${error}`);
    return c.json({ error: "Failed to delete message" }, 500);
  }
});

Deno.serve(app.fetch);
