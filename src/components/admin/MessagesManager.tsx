import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Trash2, Mail, MailOpen } from "lucide-react";
import { toast } from "sonner";

interface Message {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface MessagesManagerProps {
  accessToken: string;
}

// Get API base URL from environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export function MessagesManager({ accessToken }: MessagesManagerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL.replace(/\/+$/, "")}/messages`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );
      const data = await response.json();
      setMessages(data.messages || []);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const response = await fetch(
        `${API_BASE_URL.replace(/\/+$/, "")}/messages/${id}/read`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Failed to mark message as read");
      }

      setMessages(
        messages.map((msg) => (msg._id === id ? { ...msg, read: true } : msg))
      );
      toast.success("Message marked as read");
    } catch (error) {
      console.error("Error marking message as read:", error);
      toast.error("Failed to update message");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this message?")) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL.replace(/\/+$/, "")}/messages/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete message");
      }

      setMessages(messages.filter((msg) => msg._id !== id));
      toast.success("Message deleted");
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message");
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const unreadCount = messages.filter((msg) => !msg.read).length;

  if (loading) {
    return <div className="text-center py-8">Loading messages...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-blue-900">Contact Messages</h2>
          {unreadCount > 0 && (
            <p className="text-gray-600 mt-1">
              {unreadCount} unread message{unreadCount !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {messages.map((message) => (
          <Card
            key={message._id}
            className={`p-6 ${!message.read ? "border-red-500 border-2" : ""}`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {message.read ? (
                  <MailOpen className="w-5 h-5 text-gray-400" />
                ) : (
                  <Mail className="w-5 h-5 text-red-600" />
                )}
                <div>
                  <h3 className="text-lg text-blue-900">{message.name}</h3>
                  <p className="text-sm text-gray-600">
                    {formatDate(message.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!message.read && (
                  <Badge variant="destructive" className="bg-red-600">
                    New
                  </Badge>
                )}
                {!message.read && (
                  <Button
                    onClick={() => handleMarkAsRead(message._id)}
                    variant="outline"
                    size="sm"
                  >
                    Mark as Read
                  </Button>
                )}
                <Button
                  onClick={() => handleDelete(message._id)}
                  variant="destructive"
                  size="sm"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-600">Email:</span>
                <a
                  href={`mailto:${message.email}`}
                  className="text-red-600 hover:underline"
                >
                  {message.email}
                </a>
              </div>
              {message.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Phone:</span>
                  <a
                    href={`tel:${message.phone}`}
                    className="text-red-600 hover:underline"
                  >
                    {message.phone}
                  </a>
                </div>
              )}
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700 whitespace-pre-wrap">
                {message.message}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {messages.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No messages yet. Messages from the contact form will appear here.
        </div>
      )}
    </div>
  );
}
