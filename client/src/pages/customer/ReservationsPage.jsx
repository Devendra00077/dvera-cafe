import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  Users,
  Sun,
  Moon,
  CheckCircle2,
  MapPin,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDate, RESERVATION_STATUS_META } from '../../utils/formatters';

export default function ReservationsPage() {
  const {
    settings,
    user,
    reservations,
    getAvailableTables,
    fetchLiveAvailability,
    createReservation,
    updateReservationStatus,
    apiLive,
  } = useApp();
  const navigate = useNavigate();

  const todayISO = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayISO);
  const [session, setSession] = useState('DINNER');
  const [guests, setGuests] = useState(2);

  const slots = session === 'LUNCH' ? settings.lunchSlots : settings.dinnerSlots;
  const [selectedSlot, setSelectedSlot] = useState(settings.dinnerSlots[3]); // 8:00 PM default
  const [selectedTableId, setSelectedTableId] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const handleSessionChange = (newSession) => {
    setSession(newSession);
    const list = newSession === 'LUNCH' ? settings.lunchSlots : settings.dinnerSlots;
    setSelectedSlot(list[0]);
    setSelectedTableId('');
  };

  const [liveTables, setLiveTables] = useState(null);

  useEffect(() => {
    if (!apiLive) {
      setLiveTables(null);
      return;
    }
    let active = true;
    fetchLiveAvailability({ date, session, guests, slotStart: selectedSlot.start }).then((res) => {
      if (!active || !res?.selectedSlot?.tables) return;
      setLiveTables(res.selectedSlot.tables);
    });
    return () => {
      active = false;
    };
  }, [apiLive, date, session, guests, selectedSlot.start, reservations, fetchLiveAvailability]);

  const tableOptions = useMemo(
    () => liveTables || getAvailableTables(date, selectedSlot.start, guests),
    [liveTables, getAvailableTables, date, selectedSlot.start, guests, reservations]
  );

  const eligibleCount = tableOptions.filter((t) => t.isEligible).length;

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!selectedTableId) return;
    const result = await createReservation({
      userName: guestName || 'Guest',
      userEmail: user?.email || '',
      userPhone: guestPhone || '',
      tableId: selectedTableId,
      date,
      session,
      slotStart: selectedSlot.start,
      slotEnd: selectedSlot.end,
      slotLabel: selectedSlot.label,
      guests,
      specialRequests,
    });
    if (result?.reservation) {
      setConfirmedBooking(result.reservation);
      setSelectedTableId('');
      setSpecialRequests('');
    } else if (result?.error === 'AUTH_REQUIRED') {
      navigate('/login');
    }
  };

  const selectedTableObj = tableOptions.find((t) => t.id === selectedTableId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 md:pt-8 space-y-8">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-espresso text-white p-6 md:p-9 shadow-card-hover">
        <div className="relative z-10 max-w-xl space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-terracotta text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Lunch &amp; Dinner Dining
          </span>
          <h1 className="text-[28px] md:text-[40px] font-extrabold leading-tight">
            Reserve Your Table at D&apos;VERA
          </h1>
          <p className="text-[13.5px] md:text-[15px] text-white/75">
            Real-time table availability with automatic double-booking protection. Choose your cozy Indoor, Window, or Outdoor spot.
          </p>
        </div>
        <img
          src="/images/hero-dining.jpg"
          alt="D'VERA Cafe dining"
          className="hidden md:block absolute right-0 top-0 bottom-0 w-[44%] object-cover opacity-80"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 30%, black 100%)',
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 30%, black 100%)',
          }}
        />
      </section>

      {confirmedBooking && (
        <div className="bg-herb-soft border border-herb/30 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-up">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-herb shrink-0 mt-0.5" />
            <div>
              <h3 className="font-extrabold text-[16px] text-espresso">
                Table {confirmedBooking.tableNumber} Reserved! ({confirmedBooking.bookingNumber})
              </h3>
              <p className="text-[13px] text-cocoa mt-0.5">
                {formatDate(confirmedBooking.date)} · {confirmedBooking.slotLabel} ({confirmedBooking.session}) ·{' '}
                {confirmedBooking.guests} guests · {confirmedBooking.tableName} ({confirmedBooking.zone})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmedBooking(null)}
            className="px-4 py-2 rounded-full bg-white text-espresso text-[12.5px] font-bold border border-sand shrink-0"
          >
            Book Another
          </button>
        </div>
      )}

      {/* Main Booking Grid */}
      <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* 1. Date, Session & Guests */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-4">
            <h2 className="font-bold text-[16px] text-espresso">1. Choose Date, Session &amp; Party Size</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-cocoa mb-1.5">Date</label>
                <input
                  type="date"
                  min={todayISO}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setSelectedTableId('');
                  }}
                  className="w-full h-11 px-3.5 rounded-xl bg-cream border border-sand text-[13.5px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-cocoa mb-1.5">Session</label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-cream-deep h-11">
                  <button
                    type="button"
                    onClick={() => handleSessionChange('LUNCH')}
                    className={`rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1 transition ${
                      session === 'LUNCH' ? 'bg-white text-terracotta shadow-sm' : 'text-cocoa'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" /> Lunch
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSessionChange('DINNER')}
                    className={`rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1 transition ${
                      session === 'DINNER' ? 'bg-white text-terracotta shadow-sm' : 'text-cocoa'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" /> Dinner
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-cocoa mb-1.5">Guests</label>
                <div className="flex items-center justify-between h-11 px-2 rounded-xl bg-cream border border-sand">
                  <button
                    type="button"
                    onClick={() => {
                      setGuests((g) => Math.max(1, g - 1));
                      setSelectedTableId('');
                    }}
                    className="w-7 h-7 rounded-lg bg-white text-espresso font-bold shadow-sm"
                  >
                    −
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-espresso tabular-nums">
                    <Users className="w-4 h-4 text-terracotta" /> {guests}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGuests((g) => Math.min(8, g + 1));
                      setSelectedTableId('');
                    }}
                    className="w-7 h-7 rounded-lg bg-terracotta text-white font-bold shadow-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Slots */}
            <div>
              <label className="block text-[11.5px] font-semibold text-cocoa mb-2">
                Select {session === 'LUNCH' ? 'Lunch' : 'Dinner'} Time Slot (90 mins dining)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {slots.map((slot) => {
                  const active = selectedSlot.start === slot.start;
                  return (
                    <button
                      key={slot.start}
                      type="button"
                      onClick={() => {
                        setSelectedSlot(slot);
                        setSelectedTableId('');
                      }}
                      className={`py-2.5 px-2 rounded-xl text-[12.5px] font-bold border transition ${
                        active
                          ? 'bg-terracotta text-white border-terracotta shadow-sm'
                          : 'bg-cream border-sand text-espresso hover:border-terracotta/60'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Available Tables */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-bold text-[16px] text-espresso">2. Select Your Table</h2>
              <span className="text-[12px] font-semibold text-herb bg-herb-soft px-2.5 py-1 rounded-full">
                {eligibleCount} tables available
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {tableOptions.map((table) => {
                const selected = selectedTableId === table.id;
                const disabled = !table.isEligible;
                return (
                  <button
                    key={table.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedTableId(table.id)}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      selected
                        ? 'bg-terracotta text-white border-terracotta shadow-pill'
                        : disabled
                        ? 'bg-cream-deep/60 border-sand/70 opacity-50 cursor-not-allowed'
                        : 'bg-cream-soft border-sand hover:border-terracotta hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-extrabold">{table.tableNumber}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          selected
                            ? 'bg-white/20 text-white'
                            : table.isBooked
                            ? 'bg-red-100 text-chili'
                            : !table.fitsParty
                            ? 'bg-stone-200 text-cocoa'
                            : 'bg-herb-soft text-herb'
                        }`}
                      >
                        {table.isBooked ? 'Booked' : !table.fitsParty ? 'Too Small' : 'Open'}
                      </span>
                    </div>
                    <p
                      className={`text-[12px] font-semibold mt-1 truncate ${
                        selected ? 'text-white/95' : 'text-espresso'
                      }`}
                    >
                      {table.name}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 flex items-center gap-1 ${
                        selected ? 'text-white/80' : 'text-cocoa'
                      }`}
                    >
                      <MapPin className="w-3 h-3" /> {table.zone} · Up to {table.maxCapacity}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Guest Details & Requests */}
          <div className="bg-white rounded-3xl border border-sand p-5 shadow-card space-y-3.5">
            <h2 className="font-bold text-[16px] text-espresso">3. Guest Details &amp; Special Requests</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your Full Name"
                className="px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px] focus:outline-none focus:border-terracotta"
              />
              <input
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="Phone Number"
                className="px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px] focus:outline-none focus:border-terracotta"
              />
            </div>
            <textarea
              rows={2}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Birthday surprise, high chair, quiet corner, dietary allergies..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-sand text-[13.5px] focus:outline-none focus:border-terracotta resize-none"
            />
          </div>
        </div>

        {/* Sticky Reservation Summary */}
        <div className="bg-white rounded-3xl border border-sand p-5 shadow-card h-fit space-y-4">
          <h3 className="font-bold text-[16px] text-espresso flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-terracotta" /> Booking Summary
          </h3>
          <div className="space-y-2.5 text-[13.5px] bg-cream rounded-2xl p-4 border border-sand/80">
            <div className="flex justify-between">
              <span className="text-cocoa">Date</span>
              <span className="font-bold text-espresso">{formatDate(date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cocoa">Session</span>
              <span className="font-bold text-espresso">{session}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cocoa">Time Slot</span>
              <span className="font-bold text-terracotta">
                {selectedSlot.label} ({selectedSlot.start}–{selectedSlot.end})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-cocoa">Guests</span>
              <span className="font-bold text-espresso">{guests} Guests</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-sand">
              <span className="text-cocoa">Selected Table</span>
              <span className="font-bold text-espresso">
                {selectedTableObj ? `${selectedTableObj.tableNumber} (${selectedTableObj.zone})` : 'Not selected'}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedTableId}
            className="w-full h-12 rounded-full bg-espresso hover:bg-espresso-soft disabled:opacity-45 text-white font-bold text-[14.5px] transition active:scale-[0.98]"
          >
            {selectedTableId ? 'Confirm Reservation' : 'Select a Table First'}
          </button>
          <p className="text-[11px] text-cocoa text-center">
            Free cancellation up to 2 hours before your slot.
          </p>
        </div>
      </form>

      {/* Booking History */}
      <section className="space-y-3.5">
        <h2 className="text-[20px] font-extrabold text-espresso">Your Reservations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reservations.map((res) => (
            <div
              key={res.bookingNumber}
              className="bg-white rounded-2xl border border-sand p-4 shadow-card space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-extrabold text-terracotta tabular-nums">
                  {res.bookingNumber}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    RESERVATION_STATUS_META[res.status]
                  }`}
                >
                  {res.status}
                </span>
              </div>
              <div>
                <p className="font-bold text-[14.5px] text-espresso">
                  Table {res.tableNumber} · {res.tableName}
                </p>
                <p className="text-[12.5px] text-cocoa mt-0.5">
                  {formatDate(res.date)} · {res.slotLabel} ({res.session})
                </p>
                <p className="text-[12px] text-cocoa">
                  {res.guests} guests · {res.zone} section
                </p>
              </div>
              {res.specialRequests && (
                <p className="text-[11.5px] text-cocoa bg-cream px-2.5 py-1.5 rounded-lg italic">
                  &ldquo;{res.specialRequests}&rdquo;
                </p>
              )}
              {(res.status === 'Pending' || res.status === 'Confirmed') && (
                <button
                  type="button"
                  onClick={() => updateReservationStatus(res.bookingNumber, 'Cancelled')}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-chili hover:underline pt-1"
                >
                  <XCircle className="w-3.5 h-3.5" /> Cancel Reservation
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
