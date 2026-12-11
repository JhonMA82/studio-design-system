
import type { CSSProperties } from "react";

import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useShallow } from "zustand/react/shallow";

import { cn } from "cn";

import { BrandedLogo } from "@/components/branded-logo";
import { APP_CONFIG } from "@/config/app-config";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { users } from "@/data/users";
import { getDashboardLayout } from "@/server/server-actions";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { AccountSwitcher } from "./-components/header/account-switcher";
import { GitHubRepositoriesMenu } from "./-components/header/github-repositories-menu";
import { LayoutControls } from "./-components/header/layout-controls";
import { SearchDialog } from "./-components/header/search-dialog";
import { ThemeSwitcher } from "./-components/header/theme-switcher";
import { SecondaryNav, TopNav } from "./-components/header/top-nav";
import { AppSidebar } from "./-components/sidebar/app-sidebar";

export const Route = createFileRoute("/(main)/dashboard")({
  loader: () => getDashboardLayout(),
  component: DashboardLayout,
});

function DashboardLayout() {
  const loaderData = Route.useLoaderData();
  const live = usePreferencesStore(useShallow(function (s) {
    return { layout: s.values.layout, isSynced: s.isSynced };
  }));
  const layoutMode = live.isSynced ? live.layout : loaderData.layout;
  const variant = layoutMode === "floating" ? "floating" : layoutMode === "inset" ? "inset" : loaderData.variant;
  const collapsible = layoutMode === "rail" ? "icon" : loaderData.collapsible;
  const defaultOpen = layoutMode === "rail" ? false : loaderData.defaultOpen;
  const showSidebar = layoutMode !== "topnav";
  const showTopNav = layoutMode === "topnav" || layoutMode === "hybrid";

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={{ "--sidebar-width": "calc(var(--spacing) * 68)" } as CSSProperties}
    >
      {showSidebar ? <AppSidebar variant={variant} collapsible={collapsible} /> : null}
      {layoutMode === "double" ? <SecondaryNav /> : null}
      <SidebarInset
        className={cn(
          "[html[data-content-layout=centered]_&>*]:mx-auto",
          "[html[data-content-layout=centered]_&>*]:w-full",
          "[html[data-content-layout=centered]_&>*]:max-w-screen-2xl",
          "peer-data-[variant=inset]:border",
          "[--dashboard-header-height:--spacing(12)]",
          "min-w-0 overflow-x-clip",
        )}
      >
        <header
          className={cn(
            "flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12",
            "[html[data-navbar-style=sticky]_&]:bg-background/50 [html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-50 [html[data-navbar-style=sticky]_&]:overflow-hidden [html[data-navbar-style=sticky]_&]:rounded-t-[inherit] [html[data-navbar-style=sticky]_&]:backdrop-blur-md",
          )}
        >
          <div className="flex w-full items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-1 lg:gap-2">
              {layoutMode === "topnav" ? (
                <Link to="/dashboard/default" className="flex items-center gap-2 font-semibold">
                  <BrandedLogo className="size-7" />
                  <span>{APP_CONFIG.name}</span>
                </Link>
              ) : (
                <>
                  <SidebarTrigger className="-ml-1" />
                  <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
                </>
              )}
              <SearchDialog />
            </div>
            <div className="flex items-center gap-2">
              <LayoutControls />
              <ThemeSwitcher />
              <GitHubRepositoriesMenu />
              <AccountSwitcher users={users} />
            </div>
          </div>
        </header>
        {showTopNav ? <TopNav /> : null}
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
