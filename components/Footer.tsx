import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  return (
    <footer className="flex flex-col items-center px-20 bg-gray-800 text-gray-300">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 py-5 border-b">
        <div className="flex flex-col">
          <p className="font-bold text-gray-100">Company Info</p>
          <Link href="">About Us</Link>
          <Link href="">Contact Us</Link>
          <Link href="">Carrers</Link>
          <Link href="">FAQs</Link>
          <Link href="">Terms of Sevices</Link>
          <Link href="">Privacy Policy</Link>
        </div>
        <div className="flex flex-col">
          <p className="font-bold text-gray-100">Help</p>
          <Link href="">Account Support</Link>
          <Link href="">Listing Events</Link>
          <Link href="">Event Ticketing</Link>
          <Link href="">Ticket Purchase Terms and Conditions</Link>
        </div>
        <div className="flex flex-col">
          <p className="font-bold text-gray-100">Catergories</p>
          <Link href="">Concerts & Gigs</Link>
          <Link href="">Festivals & Lifestyle</Link>
          <Link href="">Buisness & Networking</Link>
          <Link href="">Food & Drinks</Link>
          <Link href="">Performing Arts</Link>
          <Link href="">Sports & Outdoors</Link>
          <Link href="">Exibitions</Link>
          <Link href="">Workshops, Confrences & Classes</Link>
        </div>
        <div className="flex flex-col">
          <p className="font-bold text-gray-100">Follow Us</p>
          <Link href="">Facebook</Link>
          <Link href="">Instagram</Link>
          <Link href="">Twitter</Link>
          <Link href="">Youtube</Link>
        </div>
        <div className="flex flex-col gap-3">
          <p className="font-bold text-gray-100">Download The App</p>
          <Link href="" className="border-gray-500 rounded-sm border flex gap-3 w-[150]">
            <Image src="/playstore.png" width={40} height={10} alt="" />
            Get it on <br /> Google Play
          </Link>
          <Link href="" className="border-gray-500 rounded-sm border flex gap-3 w-[150]">
            <Image src="/app-store.png" width={50} height={10} alt="" />
            Get it on <br /> App Store
          </Link>
        </div>
      </div>
      <p className="py-5">© 2026 Eventify. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
