import { SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components//app-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh w-full">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main area */}
      <SidebarInset>
        {/* Mobile header */}
        <header className="flex h-14 items-center gap-3 border-b px-4 md:hidden">
          <SidebarTrigger />
          <span className="font-semibold">LeadGen AI</span>
        </header>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </SidebarInset>
    </div>
  );
}
