import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  Phone,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  format,
  addDays,
  startOfWeek,
  isSameDay,
  addWeeks,
  subWeeks,
  isToday,
  isPast,
} from "date-fns";
import { pl } from "date-fns/locale";

const HOURS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
];
const KONSULTANCI = ["Jan Kowalski", "Anna Nowak", "Piotr Wiśniewski"];

export default function Konsultacje() {
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingData, setBookingData] = useState({
    temat: "",
    opis: "",
    numer_telefonu: "",
  });
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      const user = await base44.auth.me();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

  const { data: konsultacje = [], isLoading } = useQuery({
    queryKey: ["konsultacje"],
    queryFn: () => base44.entities.Konsultacja.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Konsultacja.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["konsultacje"] });
      setShowBookingDialog(false);
      setSelectedSlot(null);
      setBookingData({ temat: "", opis: "", numer_telefonu: "" });
    },
  });

  const weekDays = Array.from({ length: 5 }, (_, i) =>
    addDays(currentWeekStart, i)
  );

  const isSlotBooked = (date, hour) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return konsultacje.some(
      (k) => k.data === dateStr && k.godzina_start === hour
    );
  };

  const isSlotMine = (date, hour) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return konsultacje.some(
      (k) =>
        k.data === dateStr &&
        k.godzina_start === hour &&
        k.created_by === currentUser?.email
    );
  };

  const getSlotStatus = (date, hour) => {
    if (isPast(new Date(`${format(date, "yyyy-MM-dd")}T${hour}`))) {
      return "past";
    }
    if (isSlotMine(date, hour)) {
      return "mine";
    }
    if (isSlotBooked(date, hour)) {
      return "booked";
    }
    return "available";
  };

  const handleSlotClick = (date, hour) => {
    const status = getSlotStatus(date, hour);
    if (status === "available") {
      setSelectedSlot({ date, hour });
      setShowBookingDialog(true);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot || !bookingData.temat || !bookingData.numer_telefonu)
      return;

    await createMutation.mutateAsync({
      data: format(selectedSlot.date, "yyyy-MM-dd"),
      godzina_start: selectedSlot.hour,
      godzina_koniec: `${parseInt(selectedSlot.hour) + 1}:00`,
      temat: bookingData.temat,
      opis: bookingData.opis,
      numer_telefonu: bookingData.numer_telefonu,
      status: "zarezerwowana",
      konsultant: KONSULTANCI[Math.floor(Math.random() * KONSULTANCI.length)],
    });
  };

  const myKonsultacje = konsultacje.filter(
    (k) => k.created_by === currentUser?.email
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link
              to={createPageUrl("Home")}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl flex items-center justify-center">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Konsultacje telefoniczne
                </h1>
                <p className="text-sm text-slate-500">
                  Umów się na prywatną rozmowę z ekspertem
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Kalendarz */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {/* Nawigacja tygodnia */}
              <div className="flex items-center justify-between p-4 border-b border-slate-200">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setCurrentWeekStart(subWeeks(currentWeekStart, 1))
                  }
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <h3 className="font-semibold text-slate-900">
                  {format(currentWeekStart, "d MMMM", { locale: pl })} -{" "}
                  {format(addDays(currentWeekStart, 4), "d MMMM yyyy", {
                    locale: pl,
                  })}
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setCurrentWeekStart(addWeeks(currentWeekStart, 1))
                  }
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              {/* Siatka kalendarza */}
              <div className="overflow-x-auto">
                <div className="min-w-[640px]">
                  {/* Nagłówki dni */}
                  <div className="grid grid-cols-6 border-b border-slate-200">
                    <div className="p-3 bg-slate-50" />
                    {weekDays.map((day) => (
                      <div
                        key={day.toString()}
                        className={`p-3 text-center border-l border-slate-200 ${
                          isToday(day) ? "bg-red-50" : "bg-slate-50"
                        }`}
                      >
                        <div className="text-xs text-slate-500 uppercase">
                          {format(day, "EEE", { locale: pl })}
                        </div>
                        <div
                          className={`text-lg font-semibold ${
                            isToday(day) ? "text-red-600" : "text-slate-900"
                          }`}
                        >
                          {format(day, "d")}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sloty godzinowe */}
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="grid grid-cols-6 border-b border-slate-100"
                    >
                      <div className="p-3 text-sm text-slate-500 bg-slate-50 flex items-center justify-center">
                        {hour}
                      </div>
                      {weekDays.map((day) => {
                        const status = getSlotStatus(day, hour);
                        return (
                          <button
                            key={`${day}-${hour}`}
                            onClick={() => handleSlotClick(day, hour)}
                            disabled={status !== "available"}
                            className={`p-2 border-l border-slate-100 min-h-[60px] transition-all ${
                              status === "available"
                                ? "hover:bg-green-50 cursor-pointer"
                                : status === "mine"
                                ? "bg-red-100 cursor-default"
                                : status === "booked"
                                ? "bg-slate-100 cursor-not-allowed"
                                : "bg-slate-50 cursor-not-allowed opacity-50"
                            }`}
                          >
                            {status === "mine" && (
                              <div className="bg-red-600 text-white text-xs rounded-lg p-2">
                                <Check className="w-3 h-3 mx-auto mb-1" />
                                Twoja rezerwacja
                              </div>
                            )}
                            {status === "booked" && (
                              <div className="bg-slate-300 text-slate-600 text-xs rounded-lg p-2">
                                <X className="w-3 h-3 mx-auto mb-1" />
                                Zajęte
                              </div>
                            )}
                            {status === "available" && (
                              <div className="text-green-600 text-xs">
                                Dostępne
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Legenda */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-white border border-green-300 rounded" />
                  <span className="text-slate-600">Dostępne</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-100 rounded" />
                  <span className="text-slate-600">Twoje rezerwacje</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-slate-200 rounded" />
                  <span className="text-slate-600">Zajęte</span>
                </div>
              </div>
            </div>
          </div>

          {/* Panel boczny */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-24">
              <h3 className="font-semibold text-slate-900 mb-4">
                Twoje rezerwacje
              </h3>

              {myKonsultacje.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">
                    Nie masz jeszcze żadnych rezerwacji
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myKonsultacje
                    .filter(
                      (k) => !isPast(new Date(`${k.data}T${k.godzina_start}`))
                    )
                    .sort(
                      (a, b) =>
                        new Date(`${a.data}T${a.godzina_start}`) -
                        new Date(`${b.data}T${b.godzina_start}`)
                    )
                    .slice(0, 5)
                    .map((konsultacja) => (
                      <div
                        key={konsultacja.id}
                        className="bg-slate-50 rounded-xl p-4"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-slate-500" />
                          <span className="text-sm font-medium text-slate-900">
                            {format(new Date(konsultacja.data), "d MMMM", {
                              locale: pl,
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-600">
                            {konsultacja.godzina_start} -{" "}
                            {konsultacja.godzina_koniec}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700 font-medium">
                          {konsultacja.temat}
                        </p>
                        <Badge className="mt-2 bg-amber-100 text-amber-700 border-0">
                          {konsultacja.status === "zarezerwowana"
                            ? "Oczekuje"
                            : konsultacja.status}
                        </Badge>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Dialog rezerwacji */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Zarezerwuj konsultację</DialogTitle>
          </DialogHeader>

          {selectedSlot && (
            <div className="space-y-4">
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {format(selectedSlot.date, "d MMMM yyyy", { locale: pl })}
                    </p>
                    <p className="text-sm text-slate-600">
                      {selectedSlot.hour} - {parseInt(selectedSlot.hour) + 1}:00
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Temat konsultacji *</Label>
                <Input
                  value={bookingData.temat}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, temat: e.target.value })
                  }
                  placeholder="Np. Złożenie wniosku o zasiłek"
                />
              </div>

              <div className="space-y-2">
                <Label>Numer telefonu *</Label>
                <Input
                  value={bookingData.numer_telefonu}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      numer_telefonu: e.target.value,
                    })
                  }
                  placeholder="+48 123 456 789"
                />
              </div>

              <div className="space-y-2">
                <Label>Opis sprawy (opcjonalnie)</Label>
                <Textarea
                  value={bookingData.opis}
                  onChange={(e) =>
                    setBookingData({ ...bookingData, opis: e.target.value })
                  }
                  placeholder="Krótko opisz sprawę, w której potrzebujesz pomocy..."
                  rows={3}
                />
              </div>

              <Button
                onClick={handleBooking}
                disabled={
                  !bookingData.temat ||
                  !bookingData.numer_telefonu ||
                  createMutation.isPending
                }
                className="w-full bg-amber-600 hover:bg-amber-700"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Rezerwuję...
                  </>
                ) : (
                  "Zarezerwuj termin"
                )}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
