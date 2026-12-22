import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}