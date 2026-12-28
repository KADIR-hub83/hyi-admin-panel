import { getCurrentUserDashboardRoute } from "@/lib/config/dashboadUtil";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";
import { SidebarTrigger } from "./ui/sidebar";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCookie } from "@/lib/cookies";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Skeleton } from "./ui/skeleton";
import {
  Bell,
  FolderKanban,
  LifeBuoy,
  Megaphone,
  MessageCircle,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { talentApi } from "@/lib/services/talentApi";

type Crumb = {
  id: string | number;
  name: string;
  link?: string;
  isDashboard?: boolean;
};

type CrumbsProps = {
  crumbs: {
    parents: Crumb[];
    title: string;
  };
};

interface NotificationData {
  id: string;
  message: string;
  createdAt: string;
  type: string;
  status: boolean;
  link: string;
}

// API Response types
interface TriggerToEntry {
  user: string;
  status: "read" | "unread";
}

interface RawNotificationData {
  _id: string;
  notificationText: string;
  createdAt: string;
  type: string;
  triggerTo?: TriggerToEntry[];
  hyperLink?: string;
}

interface NotificationApiResponse {
  data: RawNotificationData[];
  error?: string;
}

export default function Crumbs({ crumbs }: CrumbsProps) {
  const token = getCookie("token") || "";
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] =
    useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [adminId, setAdminId] = useState("");

  const handleClick = (parent: Crumb, e: React.MouseEvent) => {
    e.preventDefault();

    if (parent.isDashboard) {
      const dashboardRoute = getCurrentUserDashboardRoute();
      router.push(dashboardRoute);
    } else if (parent.link) {
      router.push(parent.link);
    }
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await talentApi.getUserData(token);
        if (response?.data) {
          setAdminId(response.data._id);
        }
      } catch (error) {
        console.error("Error fetching user data", error);
        setLoading(false);
      }
    };
    fetchAdminData();
  }, [token]);

  // Add initial fetch and periodic refresh for notifications
  useEffect(() => {
    if (adminId) {
      fetchNotifications();
      // Refresh notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [adminId]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL_SECONDARY}/get-my-notifications`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );
      const data: NotificationApiResponse = await res.json();
      if (res.ok) {
        const formatted: NotificationData[] = (data?.data || []).map(
          (n: RawNotificationData) => ({
            id: n._id,
            message: n.notificationText,
            createdAt: new Date(n.createdAt).toLocaleString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              day: "numeric",
              month: "short",
            }),
            type: n.type,
            status:
              n.triggerTo?.find(
                (entry: TriggerToEntry) => entry.user === adminId
              )?.status === "read",
            link: n.hyperLink || "#",
          })
        );
        setNotifications(formatted);
        // Count unread notifications
        const unreadCount = formatted.filter(
          (n: NotificationData) => !n.status
        ).length;
        setUnreadNotificationsCount(unreadCount);
      } else {
        console.error("Failed to fetch:", data?.error || "Unknown error");
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const clearAllNotifications = async (): Promise<void> => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL_SECONDARY}/notifications/read-all`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookie("token")}`,
          },
        }
      );
      if (response.ok) {
        setNotifications((prev: NotificationData[]) =>
          prev.map((item) => ({ ...item, status: true }))
        );
        setUnreadNotificationsCount(0);
      } else {
        console.error("Failed to clear all notifications");
      }
    } catch (error) {
      console.error("Error clearing all notifications:", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "announcement":
        return <Megaphone className="w-4 h-4 mr-2 text-blue-500" />;
      case "support":
        return <LifeBuoy className="w-4 h-4 mr-2 text-red-500" />;
      case "project":
        return <FolderKanban className="w-4 h-4 mr-2 text-purple-500" />;
      case "message":
        return <MessageCircle className="w-4 h-4 mr-2 text-green-500" />;
      case "team":
        return <UsersRound className="w-4 h-4 mr-2 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />

      <Breadcrumb className="flex items-center overflow-x-auto max-w-full whitespace-nowrap text-sm">
        <BreadcrumbList className="flex items-center gap-1">
          {crumbs.parents.map((parent) => {
            const linkHref = parent.isDashboard
              ? getCurrentUserDashboardRoute()
              : parent.link || "#";

            return (
              <div key={parent.id} className="flex items-center gap-1">
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href={linkHref}
                    onClick={(e) => handleClick(parent, e)}
                    className="cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    {parent.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </div>
            );
          })}
          <BreadcrumbItem>
            <BreadcrumbLink href="#" className="font-medium text-foreground">
              {crumbs.title}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      {/* Notification Icon */}
      <div className="ml-auto">
        <HoverCard
          open={hovered}
          onOpenChange={(open) => {
            setHovered(open);
            if (open) fetchNotifications();
          }}
        >
          <HoverCardTrigger asChild>
            <div className="w-fit h-fit px-2.5 py-2 cursor-pointer relative">
              <Bell
                strokeWidth={2.0}
                className="w-5 h-5 mr-2 text-primary hover:text-muted-foreground/80"
                onClick={() => {
                  router.push("/notifications");
                }}
              />
              {unreadNotificationsCount > 0 && (
                <div className="absolute -top-0.5 right-2.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadNotificationsCount > 9
                    ? "9+"
                    : unreadNotificationsCount}
                </div>
              )}
            </div>
          </HoverCardTrigger>
          <HoverCardContent className="w-96 max-h-[350px] overflow-y-auto space-y-2">
            <div className="font-semibold text-sm">Notifications</div>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ) : notifications.length > 0 ? (
              <>
                {notifications
                  .filter((n: NotificationData) => !n.status)
                  .slice(0, 4)
                  .map((n: NotificationData) => (
                    <Link
                      key={n.id}
                      href={`/notifications`}
                      onClick={() => {
                        setNotifications((prev: NotificationData[]) =>
                          prev.map((item: NotificationData) =>
                            item.id === n.id ? { ...item, status: true } : item
                          )
                        );
                      }}
                      className="block p-3 rounded-md border border-muted bg-muted/20 hover:bg-muted transition-all"
                    >
                      <div className="flex items-center gap-1">
                        {getIcon(n.type)}
                        <div className="flex-1">
                          <p className="text-sm text-foreground">{n.message}</p>
                          <span className="text-xs text-muted-foreground">
                            {n.createdAt}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                <div className="flex justify-between items-center mt-1 py-4">
                  {unreadNotificationsCount > 0 ? (
                    <button
                      onClick={clearAllNotifications}
                      className="text-xs text-primary hover:underline"
                    >
                      Mark All as Read
                    </button>
                  ) : (
                    <span className="text-sm text-muted-foreground">
                      No Unread Notifications
                    </span>
                  )}
                  <Link
                    href="/notifications"
                    className="text-xs text-primary hover:underline"
                  >
                    View All →
                  </Link>
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground text-center py-4">
                No Unread Notifications
              </div>
            )}
          </HoverCardContent>
        </HoverCard>
      </div>
    </header>
  );
}
