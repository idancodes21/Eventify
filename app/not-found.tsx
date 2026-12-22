import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import NotFoundContent from "@/components/NotFoundContent";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Navbar />
      <NotFoundContent />
      <Footer />
    </div>
  );
}
