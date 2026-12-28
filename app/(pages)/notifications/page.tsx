"use client";

import { useEffect, useState } from "react";
import Crumbs from "@/components/crumbs";
import { getCookie } from "@/lib/cookies";
import { talentApi } from "@/lib/services/talentApi";
import { CardDescription, CardTitle } from "@/components/ui/card";

// Type definitions
interface TriggerTo {
  user: string;
  status: "read" | "unread";
  pushStatus: "sent" | "not_sent";
  _id: string;
}

interface RawNotification {
  _id: string;
  type: string;
  notificationText: string;
  hyperLink: string | null;
  triggerTo: TriggerTo[];
  triggerToRole: string | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface NotificationApiResponse {
  success: boolean;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  unreadCount: number;
  data: RawNotification[];
}

interface FormattedNotification {
  id: string;
  message: string;
  createdAt: string;
  type: string;
  link: string;
  read: boolean;
}

export default function Notifications() {
  const token = getCookie("token") || "";
  const [notifications, setNotifications] = useState<FormattedNotification[]>(
    []
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [profileId, setProfileId] = useState<string>("");

  const breadcrumbs = {
    parents: [{ id: 1, name: "Dashboard", isDashboard: true }],
    title: "Notifications",
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data?._id) {
          setProfileId(response.data._id);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [token]);

  useEffect(() => {
    if (profileId) {
      fetchNotifications();
    }
  }, [profileId]);

  const fetchNotifications = async (): Promise<void> => {
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL_SECONDARY}/get-my-notifications`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );
      const data: NotificationApiResponse = await res.json();
      const formatted: FormattedNotification[] = (data?.data || []).map(
        (n: RawNotification) => ({
          id: n._id,
          message: n.notificationText,
          createdAt: new Date(n.createdAt).toLocaleString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "numeric",
            month: "short",
          }),
          type: n.type,
          link: n.hyperLink || "#",
          read:
            n.triggerTo?.find((entry: TriggerTo) => entry.user === profileId)
              ?.status === "read",
        })
      );
      setNotifications(formatted);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  const markNotificationAsRead = async (
    notificationId: string
  ): Promise<void> => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL_SECONDARY}/update-status-to-read/${notificationId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );
      if (response.ok) {
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notificationId ? { ...item, read: true } : item
          )
        );
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleNotificationClick = (
    notification: FormattedNotification
  ): void => {
    if (!notification.read) {
      markNotificationAsRead(notification.id);
    }
    if (notification.link && notification.link !== "#") {
      window.location.href = notification.link;
    }
  };

  return (
    <>
      <Crumbs crumbs={breadcrumbs} />
      <div className="flex justify-between p-4 pb-0">
        <div>
          <CardTitle className="text-brand-600">Notifications</CardTitle>
          <CardDescription className="mt-2">
            Stay updated with your latest notifications
          </CardDescription>
        </div>
      </div>
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      ) : notifications?.length > 0 ? (
        <div className="space-y-4 p-4">
          {notifications?.map((notification) => (
            <div
              key={notification?.id}
              onClick={() => handleNotificationClick(notification)}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-md ${
                notification?.read
                  ? "bg-white border-gray-200"
                  : "bg-blue-50 border-blue-200"
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p
                      className={`text-sm font-medium ${
                        notification?.read ? "text-gray-900" : "text-blue-900"
                      }`}
                    >
                      {notification?.message}
                    </p>
                    {!notification.read && (
                      <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center space-x-4 text-xs text-gray-500">
                    <span>{notification?.createdAt}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <CardTitle className="text-brand-600">No notifications yet</CardTitle>
          <CardDescription className="mt-2">
            When you receive notifications, they&apos;ll appear here.
          </CardDescription>
        </div>
      )}
    </>
  );
}
