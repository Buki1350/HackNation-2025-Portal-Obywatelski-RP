import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  MessageSquare,
  Send,
  ChevronRight,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { pl } from "date-fns/locale";

const statusConfig = {
  nowy: {
    label: "Nowy",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: FileText,
  },
  w_trakcie_weryfikacji: {
    label: "W weryfikacji",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    icon: Clock,
  },
  przyjety: {
    label: "Przyjęty",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  w_realizacji: {
    label: "W realizacji",
    color: "bg-violet-100 text-violet-700 border-violet-200",
    icon: Loader2,
  },
  zakonczony: {
    label: "Zakończony",
    color: "bg-slate-100 text-slate-700 border-slate-200",
    icon: CheckCircle2,
  },
  odrzucony: {
    label: "Odrzucony",
    color: "bg-red-100 text-red-700 border-red-200",
    icon: AlertCircle,
  },
};

export default function MojeWnioski() {
  const [selectedWniosek, setSelectedWniosek] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      const user = await base44.auth.me();
      setCurrentUser(user);
    };
    loadUser();
  }, []);

  const { data: wnioski = [], isLoading } = useQuery({
    queryKey: ["wnioski", currentUser?.email],
    queryFn: () =>
      base44.entities.Wniosek.filter(
        { created_by: currentUser?.email },
        "-created_date"
      ),
    enabled: !!currentUser,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Wniosek.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wnioski"] });
    },
  });

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedWniosek) return;

    const updatedMessages = [
      ...(selectedWniosek.wiadomosci || []),
      {
        autor: currentUser?.full_name || currentUser?.email,
        tresc: newMessage,
        data: new Date().toISOString(),
        typ: "uzytkownik",
      },
    ];

    await updateMutation.mutateAsync({
      id: selectedWniosek.id,
      data: { wiadomosci: updatedMessages },
    });

    setSelectedWniosek((prev) => ({ ...prev, wiadomosci: updatedMessages }));
    setNewMessage("");
  };

  const getTypLabel = (typ) => {
    const types = {
      skarga: "Skarga",
      wniosek: "Wniosek",
      petycja: "Petycja",
      zapytanie: "Zapytanie",
    };
    return types[typ] || typ;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                to={createPageUrl("Home")}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-slate-600" />
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Moje wnioski
                </h1>
              </div>
            </div>
            <Link to={createPageUrl("NowyWniosek")}>
              <Button className="bg-red-600 hover:bg-red-700">
                <Plus className="w-4 h-4 mr-2" />
                Nowy wniosek
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
          </div>
        ) : wnioski.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ClipboardList className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Brak wniosków
            </h2>
            <p className="text-slate-600 mb-6">
              Nie złożyłeś jeszcze żadnego wniosku
            </p>
            <Link to={createPageUrl("NowyWniosek")}>
              <Button className="bg-red-600 hover:bg-red-700">
                Złóż pierwszy wniosek
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {wnioski.map((wniosek, index) => {
                const status =
                  statusConfig[wniosek.status] || statusConfig.nowy;
                const StatusIcon = status.icon;

                return (
                  <motion.div
                    key={wniosek.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-2xl border border-slate-200 p-6 hover:border-slate-300 hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => setSelectedWniosek(wniosek)}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {getTypLabel(wniosek.typ_zgloszenia)}
                          </Badge>
                          <Badge className={`${status.color} border`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-1">
                          {wniosek.temat}
                        </h3>
                        <p className="text-slate-600 text-sm line-clamp-2">
                          {wniosek.tresc}
                        </p>
                        <p className="text-slate-400 text-xs mt-2">
                          Złożono:{" "}
                          {format(
                            new Date(wniosek.created_date),
                            "d MMMM yyyy, HH:mm",
                            { locale: pl }
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-6">
                        {wniosek.etap_dni_pozostalo && (
                          <div className="text-center">
                            <div className="text-2xl font-bold text-slate-900">
                              {wniosek.etap_dni_pozostalo}
                            </div>
                            <div className="text-xs text-slate-500">
                              dni do kolejnego etapu
                            </div>
                          </div>
                        )}

                        {wniosek.wiadomosci?.length > 0 && (
                          <div className="flex items-center gap-2 text-slate-500">
                            <MessageSquare className="w-4 h-4" />
                            <span className="text-sm">
                              {wniosek.wiadomosci.length}
                            </span>
                          </div>
                        )}

                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Dialog szczegółów wniosku */}
      <Dialog
        open={!!selectedWniosek}
        onOpenChange={() => setSelectedWniosek(null)}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedWniosek && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">
                  {selectedWniosek.temat}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {/* Status */}
                <div className="flex items-center gap-3">
                  <Badge
                    className={`${
                      statusConfig[selectedWniosek.status]?.color
                    } border`}
                  >
                    {statusConfig[selectedWniosek.status]?.label}
                  </Badge>
                  {selectedWniosek.etap_dni_pozostalo && (
                    <span className="text-sm text-slate-600">
                      {selectedWniosek.etap_dni_pozostalo} dni do kolejnego
                      etapu
                    </span>
                  )}
                </div>

                {/* Treść */}
                <div>
                  <h4 className="font-medium text-slate-900 mb-2">
                    Treść zgłoszenia
                  </h4>
                  <p className="text-slate-600 bg-slate-50 rounded-xl p-4 whitespace-pre-wrap">
                    {selectedWniosek.tresc}
                  </p>
                </div>

                {/* Komunikacja */}
                <div>
                  <h4 className="font-medium text-slate-900 mb-3">
                    Komunikacja z urzędem
                  </h4>

                  <div className="bg-slate-50 rounded-xl p-4 max-h-60 overflow-y-auto mb-4">
                    {!selectedWniosek.wiadomosci ||
                    selectedWniosek.wiadomosci.length === 0 ? (
                      <p className="text-slate-500 text-center py-4">
                        Brak wiadomości
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {selectedWniosek.wiadomosci.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`flex ${
                              msg.typ === "uzytkownik"
                                ? "justify-end"
                                : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[80%] rounded-xl p-3 ${
                                msg.typ === "uzytkownik"
                                  ? "bg-red-600 text-white"
                                  : "bg-white border border-slate-200"
                              }`}
                            >
                              <p className="text-sm">{msg.tresc}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  msg.typ === "uzytkownik"
                                    ? "text-red-200"
                                    : "text-slate-400"
                                }`}
                              >
                                {msg.autor} •{" "}
                                {format(new Date(msg.data), "d MMM HH:mm", {
                                  locale: pl,
                                })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Napisz wiadomość do urzędu..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      rows={2}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || updateMutation.isPending}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
