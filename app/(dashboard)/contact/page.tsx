import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, Mail, Ticket } from "lucide-react";

import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact | Eventify",
  description: "Get in touch with the Eventify team.",
};

const shortcuts = [
  {
    icon: Ticket,
    title: "Question about a ticket?",
    text: "Your tickets and their codes are in My Tickets.",
    href: "/my-tickets",
    label: "Go to My Tickets",
  },
  {
    icon: CalendarPlus,
    title: "Hosting an event?",
    text: "Create a new event or manage the ones you already have.",
    href: "/my-events",
    label: "Go to My Events",
  },
];

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

export default function ContactPage() {
  return (
    <main>
      <header className="bg-[#29273e] px-6 py-14 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-yellow-400">
          Contact us
        </p>
        <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-bold text-white sm:text-4xl">
          We would love to hear from you
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-gray-300">
          Questions, feedback or something not working? Send us a message.
        </p>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-[1fr_340px]">
        <section className="relative rounded-lg border border-gray-200 bg-white p-6 sm:p-8">
          <h2 className="mb-6 text-xl font-bold text-[#2D2D3F]">
            Send us a message
          </h2>
          <ContactForm />
        </section>

        <aside className="space-y-4">
          {shortcuts.map(({ icon: Icon, title, text, href, label }) => (
            <div
              key={title}
              className="rounded-lg border border-gray-200 bg-gray-50 p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 text-[#29273e]">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-3 font-semibold text-[#2D2D3F]">{title}</h3>
              <p className="mt-1 text-sm text-gray-600">{text}</p>
              <Link
                href={href}
                className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline"
              >
                {label}
              </Link>
            </div>
          ))}

          {supportEmail && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 text-[#29273e]">
                <Mail className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="mt-3 font-semibold text-[#2D2D3F]">Email us</h3>
              <a
                href={`mailto:${supportEmail}`}
                className="mt-1 inline-block text-sm text-indigo-600 hover:underline"
              >
                {supportEmail}
              </a>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
