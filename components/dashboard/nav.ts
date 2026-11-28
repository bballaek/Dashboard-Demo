import { LifeBuoy, Settings, UserRound, type LucideIcon, type LucideProps } from "lucide-react";
import type { ComponentType } from "react";
import { GroupIcon, OverviewIcon, StudentIcon, UserRoleIcon } from "./custom-icons";

type DashboardIcon = LucideIcon | ComponentType<LucideProps>;

export type DashboardNavSubItem = {
  href: string;
  label: string;
};

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: DashboardIcon;
  children?: DashboardNavSubItem[];
};

export const dashboardNav: DashboardNavItem[] = [
  { href: "/Dashboard", label: "Overview", icon: OverviewIcon },
  { href: "/Dashboard/student", label: "Student", icon: StudentIcon },
  {
    href: "/Dashboard/group",
    label: "Group",
    icon: GroupIcon,
    children: [
      { href: "/Dashboard/group", label: "Member" },
      { href: "/Dashboard/group/overview", label: "Group Overview" },
      { href: "/Dashboard/group/check", label: "Group Check" },
    ],
  },
];

export const userRoleNav: DashboardNavItem = { href: "/Dashboard/User", label: "User Role", icon: UserRoleIcon };

export const dashboardSecondaryNav: DashboardNavItem[] = [
  { href: "/Dashboard/profile", label: "Profile", icon: UserRound },
  { href: "/Dashboard/settings", label: "Settings", icon: Settings },
  { href: "/Dashboard/support", label: "Support", icon: LifeBuoy },
];

const dashboardRoutes: DashboardNavItem[] = [
  ...dashboardNav.flatMap((item) =>
    item.children
      ? [
          item,
          ...item.children
            .filter((c) => c.href !== item.href)
            .map((c) => ({ href: c.href, label: c.label, icon: item.icon })),
        ]
      : [item],
  ),
  ...dashboardSecondaryNav,
  userRoleNav,
];

export function getDashboardNavItem(pathname: string): DashboardNavItem {
  for (const item of dashboardNav) {
    if (item.children) {
      const exactChild = item.children.find((c) => c.href === pathname);
      if (exactChild) {
        return {
          href: exactChild.href,
          label: exactChild.label,
          icon: item.icon,
        };
      }
    }
    if (item.href === pathname) return item;
  }

  const match = dashboardRoutes.find((item) =>
    item.href === "/Dashboard"
      ? pathname === "/Dashboard" || pathname === "/Dashboard/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  return match ?? dashboardNav[0];
}
