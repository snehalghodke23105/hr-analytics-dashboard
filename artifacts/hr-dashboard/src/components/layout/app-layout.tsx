import { Sidebar } from "./sidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-y-auto min-h-0 relative">
        <div className="min-h-full px-5 py-4 pt-[32px] pb-[32px] pl-[24px] pr-[24px]">
          <div className="max-w-[1400px] mx-auto pb-12">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
