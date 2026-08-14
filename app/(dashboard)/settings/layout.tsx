import SettingsSidebar from "@/components/settings/SettingSidebar";

interface SettingsLayoutProps {
  children: React.ReactNode;
}

export default function SettingsLayout({
  children,
}: SettingsLayoutProps) {
  return (
    <div className="min-h-screen bg-white">
      <div className="flex min-h-screen">
        <SettingsSidebar />

        <main className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}