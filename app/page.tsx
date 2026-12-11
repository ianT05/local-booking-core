'use client';

import { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Phone, MessageCircle, Check, Sparkles, ArrowRight } from 'lucide-react';
import { siteConfig, type ServiceItem } from '@/config/site';

const formatMoney = (amount: number) =>
  `${siteConfig.currencyCode} ${Number(amount).toLocaleString('en-US')}`;

export default function BookingPage() {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(siteConfig.services.map((s) => s.category)))],
    []
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedService, setSelectedService] = useState<ServiceItem>(siteConfig.services[0]);
const [date, setDate] = useState<string>('');

useEffect(() => {
  setDate(new Date().toISOString().split('T')[0]);
}, []);
  const [timeSlot, setTimeSlot] = useState<string>(siteConfig.timeSlots[0]);
  const [clientName, setClientName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const filteredServices = useMemo(
    () =>
      selectedCategory === 'All'
        ? siteConfig.services
        : siteConfig.services.filter((s) => s.category === selectedCategory),
    [selectedCategory]
  );

  const whatsappBookingUrl = useMemo(() => {
    const lines = [
      `Hello ${siteConfig.brandName}, I'd like to book an appointment:`,
      `• Service: ${selectedService.name} (${selectedService.duration})`,
      `• Price: ${formatMoney(selectedService.price)}`,
      `• Date: ${date}`,
      `• Preferred Time: ${timeSlot}`,
      clientName.trim() ? `• Name: ${clientName.trim()}` : null,
      notes.trim() ? `• Notes: ${notes.trim()}` : null,
    ].filter(Boolean);

    return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [selectedService, date, timeSlot, clientName, notes]);

  const handleSelectService = (service: ServiceItem) => {
    setSelectedService(service);
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 selection:bg-amber-400 selection:text-slate-950">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090D16]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#" className="text-lg font-bold tracking-wider text-white">
            {siteConfig.brandName}
          </a>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#book" className="hover:text-white">Book Slot</a>
            <a href="#location" className="hover:text-white">Hours & Location</a>
          </nav>
          <a
            href="#book"
            className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            Book Now
          </a>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 md:pt-20 md:pb-16">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Sparkles size={14} /> Instant WhatsApp Slot Confirmation
          </p>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {siteConfig.heroHeadline}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
            {siteConfig.heroSubheadline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#book"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              Reserve Your Time <ArrowRight size={16} />
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3.5 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:text-white"
            >
              View Service Menu
            </a>
          </div>
        </div>
      </section>

      <section id="services" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Service Menu</h2>
            <p className="mt-1 text-sm text-slate-400">Select a service to pre-fill your booking below.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-amber-400 text-slate-950'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {filteredServices.map((srv) => {
            const isSelected = selectedService.id === srv.id;
            return (
              <div
                key={srv.id}
                onClick={() => handleSelectService(srv)}
                className={`cursor-pointer rounded-xl border p-6 transition ${
                  isSelected
                    ? 'border-amber-400 bg-amber-400/5'
                    : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-white">{srv.name}</h3>
                      {srv.popular && (
                        <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock size={13} /> {srv.duration} • {srv.category}
                    </p>
                  </div>
                  <span className="text-base font-bold text-amber-400">
                    {formatMoney(srv.price)}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{srv.description}</p>
                <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-amber-300">
                  {isSelected ? (
                    <>
                      <Check size={14} /> Selected for booking
                    </>
                  ) : (
                    'Click to select →'
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section id="book" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
        <div className="grid gap-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white">Reserve Your Appointment</h2>
              <p className="mt-1 text-sm text-slate-400">
                Choose your preferred date and time. Your booking details open directly in WhatsApp.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                1. Service
              </label>
              <select
                value={selectedService.id}
                onChange={(e) => {
                  const found = siteConfig.services.find((s) => s.id === e.target.value);
                  if (found) setSelectedService(found);
                }}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#090D16] px-3.5 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
              >
                {siteConfig.services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {formatMoney(s.price)} ({s.duration})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  2. Preferred Date
                </label>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#090D16] px-3.5 py-3 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                  3. Your Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. David"
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#090D16] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                4. Time Slot
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {siteConfig.timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`rounded-lg border py-2.5 text-xs font-medium transition ${
                      timeSlot === slot
                        ? 'border-amber-400 bg-amber-400 text-slate-950'
                        : 'border-white/15 bg-[#090D16] text-slate-300 hover:border-white/30'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                5. Special Requests (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred specialist, style notes, etc."
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#090D16] px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#090D16] p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Booking Summary
              </p>
              <h3 className="mt-2 text-xl font-bold text-white">{selectedService.name}</h3>
              <p className="mt-1 text-sm text-slate-400">{selectedService.duration}</p>

              <dl className="mt-6 space-y-3 border-y border-white/10 py-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-400">Date</dt>
                  <dd className="font-medium text-white">{date}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Time</dt>
                  <dd className="font-medium text-white">{timeSlot}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Estimated Total</dt>
                  <dd className="text-base font-bold text-amber-400">
                    {formatMoney(selectedService.price)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                {siteConfig.enableDepositPayments
                  ? `A ${siteConfig.depositPercentage}% deposit secures peak slots.`
                  : 'No prepayment required. Confirm your exact slot directly on WhatsApp.'}
              </p>
            </div>

            <a
              href={whatsappBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
            >
              <MessageCircle size={18} /> Confirm via WhatsApp
            </a>
          </div>
        </div>
      </section>

      <footer id="location" className="mt-12 border-t border-white/10 bg-black/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold text-white">{siteConfig.brandName}</p>
            <p className="mt-2 text-sm text-slate-400">{siteConfig.tagline}</p>
          </div>
          <div className="space-y-2 text-sm text-slate-300">
            <p className="font-semibold text-white">Visit & Hours</p>
            <p className="flex items-start gap-2 text-slate-400">
              <MapPin size={16} className="mt-0.5 shrink-0 text-amber-400" /> {siteConfig.address}
            </p>
            <p className="flex items-start gap-2 text-slate-400">
              <Calendar size={16} className="mt-0.5 shrink-0 text-amber-400" /> {siteConfig.hours}
            </p>
          </div>
          <div className="space-y-2 text-sm text-slate-300">
            <p className="font-semibold text-white">Direct Contact</p>
            <p className="flex items-center gap-2 text-slate-400">
              <Phone size={16} className="text-amber-400" /> {siteConfig.phoneDisplay}
            </p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}