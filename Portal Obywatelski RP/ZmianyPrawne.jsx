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
  GitCommit,
  Search,
  Plus,
  Minus,
  Calendar,
  FileText,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { pl } from "date-fns/locale";

const kategoriaConfig = {
  prawo_cywilne: { label: "Prawo cywilne", color: "bg-blue-100 text-blue-700" },
  prawo_karne: { label: "Prawo karne", color: "bg-red-100 text-red-700" },
  prawo_pracy: { label: "Prawo pracy", color: "bg-green-100 text-green-700" },
  prawo_administracyjne: {
    label: "Prawo administracyjne",
    color: "bg-violet-100 text-violet-700",
  },
  prawo_podatkowe: {
    label: "Prawo podatkowe",
    color: "bg-amber-100 text-amber-700",
  },
  inne: { label: "Inne", color: "bg-slate-100 text-slate-700" },
};

export default function ZmianyPrawne() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterKategoria, setFilterKategoria] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  const { data: zmiany = [], isLoading } = useQuery({
    queryKey: ["zmiany-prawne"],
    queryFn: () => base44.entities.ZmianaPrawna.list("-data_zmiany"),
  });

  const filteredZmiany = zmiany.filter((zmiana) => {
    const matchesSearch =
      zmiana.tytul_aktu?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      zmiana.opis_zmiany?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      filterKategoria === "all" || zmiana.kategoria === filterKategoria;
    return matchesSearch && matchesFilter;
  });

  // Grupowanie zmian po dacie
  const groupedZmiany = filteredZmiany.reduce((acc, zmiana) => {
    const date = zmiana.data_zmiany;
    if (!acc[date]) acc[date] = [];
    acc[date].push(zmiana);
    return acc;
  }, {});

  const renderDiff = (stara, nowa) => {
    if (!stara && !nowa) return null;

    return (
      <div className="mt-4 space-y-3">
        {stara && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <div className="flex items-center gap-2 mb-2">
              <Minus className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-700">Usunięto</span>
            </div>
            <p className="text-red-800 text-sm font-mono whitespace-pre-wrap">
              {stara}
            </p>
          </div>
        )}
        {nowa && (
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Plus className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">Dodano</span>
            </div>
            <p className="text-green-800 text-sm font-mono whitespace-pre-wrap">
              {nowa}
            </p>
          </div>
        )}
      </div>
    );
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
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl flex items-center justify-center">
                <GitCommit className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Historia zmian w prawie
                </h1>
                <p className="text-sm text-slate-500">
                  Śledź zmiany przepisów w stylu kontroli wersji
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
                placeholder="Szukaj po tytule aktu lub opisie zmiany..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterKategoria} onValueChange={setFilterKategoria}>
              <SelectTrigger className="w-full md:w-56">
                <SelectValue placeholder="Filtruj po kategorii" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie kategorie</SelectItem>
                {Object.entries(kategoriaConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Timeline */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
          </div>
        ) : Object.keys(groupedZmiany).length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <GitCommit className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">
              Brak zmian
            </h2>
            <p className="text-slate-600">
              Nie znaleziono zmian w prawie spełniających kryteria
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Linia osi czasu */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-200" />

            <div className="space-y-8">
              {Object.entries(groupedZmiany)
                .sort(([a], [b]) => new Date(b) - new Date(a))
                .map(([date, zmianyDnia]) => (
                  <div key={date} className="relative">
                    {/* Data */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-white rounded-2xl border-2 border-slate-200 flex items-center justify-center z-10">
                        <Calendar className="w-6 h-6 text-slate-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {format(new Date(date), "d MMMM yyyy", {
                            locale: pl,
                          })}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {zmianyDnia.length}{" "}
                          {zmianyDnia.length === 1 ? "zmiana" : "zmian(y)"}
                        </p>
                      </div>
                    </div>

                    {/* Zmiany danego dnia */}
                    <div className="ml-20 space-y-4">
                      <AnimatePresence>
                        {zmianyDnia.map((zmiana, index) => {
                          const kategoria =
                            kategoriaConfig[zmiana.kategoria] ||
                            kategoriaConfig.inne;
                          const isExpanded = expandedId === zmiana.id;

                          return (
                            <motion.div
                              key={zmiana.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-slate-300 hover:shadow-lg transition-all"
                            >
                              <button
                                onClick={() =>
                                  setExpandedId(isExpanded ? null : zmiana.id)
                                }
                                className="w-full p-6 text-left"
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                      <Badge
                                        className={`${kategoria.color} border-0`}
                                      >
                                        {kategoria.label}
                                      </Badge>
                                      {zmiana.artykul && (
                                        <Badge
                                          variant="outline"
                                          className="font-mono"
                                        >
                                          {zmiana.artykul}
                                        </Badge>
                                      )}
                                    </div>

                                    <h4 className="text-lg font-semibold text-slate-900 mb-1">
                                      {zmiana.tytul_aktu}
                                    </h4>

                                    <p className="text-slate-600 text-sm">
                                      {zmiana.opis_zmiany}
                                    </p>

                                    {zmiana.dziennik_ustaw && (
                                      <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                                        <FileText className="w-3 h-3" />
                                        {zmiana.dziennik_ustaw}
                                      </p>
                                    )}
                                  </div>

                                  <div className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                    {isExpanded ? (
                                      <ChevronUp className="w-5 h-5 text-slate-500" />
                                    ) : (
                                      <ChevronDown className="w-5 h-5 text-slate-500" />
                                    )}
                                  </div>
                                </div>
                              </button>

                              <AnimatePresence>
                                {isExpanded &&
                                  (zmiana.stara_tresc || zmiana.nowa_tresc) && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: "auto", opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      className="px-6 pb-6 border-t border-slate-100"
                                    >
                                      <div className="pt-4">
                                        <h5 className="font-medium text-slate-900 mb-2">
                                          Porównanie zmian
                                        </h5>
                                        {renderDiff(
                                          zmiana.stara_tresc,
                                          zmiana.nowa_tresc
                                        )}
                                      </div>
                                    </motion.div>
                                  )}
                              </AnimatePresence>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
