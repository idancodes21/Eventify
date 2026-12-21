import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="flex flex-col items-center px-6 sm:px-10 lg:px-20 bg-gray-800 text-gray-300">
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 py-8 border-b border-gray-700">
        <div className="flex flex-col gap-1">
          <p className="font-bold text-gray-100 mb-1">Company Info</p>
          <Link href="/about">About Us</Link>
          <Link href="">Contact Us</Link>
          <Link href="">Careers</Link>
          <Link href="">FAQs</Link>
          <Link href="">Terms of Services</Link>
          <Link href="">Privacy Policy</Link>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-bold text-gray-100 mb-1">Help</p>
          <Link href="">Account Support</Link>
          <Link href="">Listing Events</Link>
          <Link href="">Event Ticketing</Link>
          <Link href="">Ticket Purchase Terms and Conditions</Link>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-bold text-gray-100 mb-1">Categories</p>
          <Link href="">Concerts & Gigs</Link>
          <Link href="">Festivals & Lifestyle</Link>
          <Link href="">Business & Networking</Link>
          <Link href="">Food & Drinks</Link>
          <Link href="">Performing Arts</Link>
          <Link href="">Sports & Outdoors</Link>
          <Link href="">Exhibitions</Link>
          <Link href="">Workshops, Conferences & Classes</Link>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-bold text-gray-100 mb-1">Follow Us</p>
          <Link href="">Facebook</Link>
          <Link href="">Instagram</Link>
          <Link href="">Twitter</Link>
          <Link href="">Youtube</Link>
        </div>
        <div className="flex flex-col gap-3">
          <p className="font-bold text-gray-100 mb-1">Download The App</p>
          <Link
            href=""
            className="border-gray-500 rounded-sm border flex items-center gap-3 px-2 py-1"
          >
            <Image src="/playstore.png" width={40} height={10} alt="" />
            <span>Get it on <br /> Google Play</span>
          </Link>
          <Link
            href=""
            className="border-gray-500 rounded-sm border flex items-center gap-3 px-2 py-1"
          >
            <Image src="/app-store.png" width={50} height={10} alt="" />
            <span>Get it on <br /> App Store</span>
          </Link>
        </div>
      </div>
      <p className="py-5 text-center text-sm">© 2026 Eventify. All rights reserved.</p>
    </footer>
  );
};

export default Footer;