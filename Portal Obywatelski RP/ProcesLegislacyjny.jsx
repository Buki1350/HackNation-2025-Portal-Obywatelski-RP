import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Scale,
  Clock,
  Building2,
  Landmark,
  Crown,
  BookOpen,
  XCircle,
  Search,
  ExternalLink,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, differenceInDays } from "date-fns";
import { pl } from "date-fns/locale";

const etapConfig = {
  sejm_pierwsze_czytanie: {
    label: "Sejm - I czytanie",
    icon: Building2,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    bgGradient: "from-blue-500 to-blue-600",
  },
  sejm_komisje: {
    label: "Sejm - Komisje",
    icon: Building2,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    bgGradient: "from-blue-500 to-blue-600",
  },
  sejm_drugie_czytanie: {
    label: "Sejm - II czytanie",
    icon: Building2,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    bgGradient: "from-blue-500 to-blue-600",
  },
  sejm_trzecie_czytanie: {
    label: "Sejm - III czytanie",
    icon: Building2,
    color: "bg-blue-100 text-blue-700 border-blue-200",
    bgGradient: "from-blue-500 to-blue-600",
  },
  senat: {
    label: "Senat",
    icon: Landmark,
    color: "bg-violet-100 text-violet-700 border-violet-200",
    bgGradient: "from-violet-500 to-violet-600",
  },
  prezydent: {
    label: "Prezydent",
    icon: Crown,
    color: "bg-amber-100 text-amber-700 border-amber-200",
    bgGradient: "from-amber-500 to-amber-600",
  },
  opublikowana: {
    label: "Opublikowana",
    icon: BookOpen,
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    bgGradient: "from-emerald-500 to-emerald-600",
  },
  odrzucona: {
    label: "Odrzucona",
    icon: XCircle,
    color: "bg-red-100 text-red-700 border-red-200",
    bgGradient: "from-red-500 to-red-600",
  },
};

export default function ProcesLegislacyjny() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterEtap, setFilterEtap] = useState("all");

  const { data: ustawy = [], isLoading } = useQuery({
    queryKey: ["ustawy"],
    queryFn: () => base44.entities.Ustawa.list("-created_date"),
  });

  const filteredUstawy = ustawy.filter((ustawa) => {
    const matchesSearch =
      ustawa.tytul?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ustawa.numer_druku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterEtap === "all" || ustawa.etap === filterEtap;
    return matchesSearch && matchesFilter;
  });

  const getDaysRemaining = (terminEtapu) => {
    if (!terminEtapu) return null;
    const days = differenceInDays(new Date(terminEtapu), new Date());
    return days;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link
              to={createPageUrl("Home")}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-700 to-blue-800 rounded-xl flex items-center justify-center">
                <Scale className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Proces legislacyjny
                </h1>
                <p className="text-sm text-slate-500">
                  Śledź ustawy w Sejmie, Senacie i u Prezydenta
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtry */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Szukaj po tytule lub numerze druku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterEtap} onValueChange={setFilterEtap}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filtruj po etapie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie etapy</SelectItem>
                {Object.entries(etapConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Timeline etapów */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          <h3 className="text-sm font-medium text-slate-500 mb-4">
            Ścieżka legislacyjna
          </h3>
          <div className="flex items-center justify-between overflow-x-auto pb-2">
            {[
              "sejm_pierwsze_czytanie",
              "sejm_komisje",
              "sejm_drugie_czytanie",
              "sejm_trzecie_czytanie",
              "senat",
              "prezydent",
              "opublikowana",
            ].map((etap, index, arr) => {
              const config = etapConfig[etap];
              const Icon = config.icon;
              return (
                <React.Fragment key={etap}>
                  <div className="flex flex-col items-center min-w-[80px]">
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${config.bgGradient} flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs text-slate-600 mt-2 text-center">
                      {config.label.split(" - ")[0]}
                    </span>
                  </div>
                  {index < arr.length - 1 && (
                    <ChevronRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Lista ustaw */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
          </div>
        ) : filteredUstawy.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Scale className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Brak ustaw
            </h2>
            <p className="text-slate-600">
              Nie znaleziono ustaw spełniających kryteria
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {filteredUstawy.map((ustawa, index) => {
                const etap =
                  etapConfig[ustawa.etap] || etapConfig.sejm_pierwsze_czytanie;
                const EtapIcon = etap.icon;
                const daysRemaining = getDaysRemaining(ustawa.termin_etapu);

                return (
                  <motion.div
                    key={ustawa.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-2xl border border-slate-200 p-6 hover:border-slate-300 hover:shadow-lg transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {ustawa.numer_druku && (
                            <Badge
                              variant="outline"
                              className="text-xs font-mono"
                            >
                              Druk {ustawa.numer_druku}
                            </Badge>
                          )}
                          <Badge className={`${etap.color} border`}>
                            <EtapIcon className="w-3 h-3 mr-1" />
                            {etap.label}
                          </Badge>
                        </div>

                        <h3 className="text-lg font-semibold text-slate-900 mb-2">
                          {ustawa.tytul}
                        </h3>

                        {ustawa.opis && (
                          <p className="text-slate-600 text-sm line-clamp-2 mb-2">
                            {ustawa.opis}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                          {ustawa.wnioskodawca && (
                            <span>Wnioskodawca: {ustawa.wnioskodawca}</span>
                          )}
                          {ustawa.data_wplywu && (
                            <span>
                              Wpływ:{" "}
                              {format(
                                new Date(ustawa.data_wplywu),
                                "d MMMM yyyy",
                                { locale: pl }
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        {daysRemaining !== null && (
                          <div className="text-center">
                            <div
                              className={`text-3xl font-bold ${
                                daysRemaining < 7
                                  ? "text-red-600"
                                  : daysRemaining < 14
                                  ? "text-amber-600"
                                  : "text-slate-900"
                              }`}
                            >
                              {daysRemaining}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              dni do terminu
                            </div>
                          </div>
                        )}

                        {ustawa.link_do_druku && (
                          <a
                            href={ustawa.link_do_druku}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                          >
                            <ExternalLink className="w-5 h-5 text-slate-600" />
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
