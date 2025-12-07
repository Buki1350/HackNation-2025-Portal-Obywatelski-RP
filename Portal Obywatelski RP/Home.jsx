import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  FileText,
  ClipboardList,
  Scale,
  GitCommit,
  Languages,
  Phone,
  ChevronRight,
  Shield,
} from "lucide-react";
import { motion } from "framer-motion";

const modules = [
  {
    title: "Złóż wniosek obywatelski",
    description:
      "Wypełnij oficjalny formularz skargi lub wniosku z weryfikacją AI",
    icon: FileText,
    href: "NowyWniosek",
    color: "from-red-600 to-red-700",
    accent: "bg-red-50 text-red-700",
  },
  {
    title: "Moje wnioski",
    description: "Sprawdź status złożonych wniosków i komunikuj się z urzędem",
    icon: ClipboardList,
    href: "MojeWnioski",
    color: "from-slate-700 to-slate-800",
    accent: "bg-slate-50 text-slate-700",
  },
  {
    title: "Proces legislacyjny",
    description: "Śledź ustawy w Sejmie, Senacie i u Prezydenta",
    icon: Scale,
    href: "ProcesLegislacyjny",
    color: "from-blue-700 to-blue-800",
    accent: "bg-blue-50 text-blue-700",
  },
  {
    title: "Zmiany w prawie",
    description: "Historia zmian przepisów w stylu kontroli wersji",
    icon: GitCommit,
    href: "ZmianyPrawne",
    color: "from-emerald-600 to-emerald-700",
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Tłumacz dokumentów",
    description: "Przetłumacz urzędowy język na prostszy i zrozumiały",
    icon: Languages,
    href: "Tlumacz",
    color: "from-violet-600 to-violet-700",
    accent: "bg-violet-50 text-violet-700",
  },
  {
    title: "Konsultacje telefoniczne",
    description: "Umów się na prywatną rozmowę z konsultantem",
    icon: Phone,
    href: "Konsultacje",
    color: "from-amber-600 to-amber-700",
    accent: "bg-amber-50 text-amber-700",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center shadow-lg shadow-red-200">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Portal Obywatelski RP
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-slate-900 mb-4"
          >
            Twoje sprawy urzędowe
            <span className="block text-red-600">w jednym miejscu</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto"
          >
            Składaj wnioski, śledź proces legislacyjny i bądź na bieżąco ze
            zmianami w prawie
          </motion.p>
        </div>

        {/* Module Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module, index) => (
            <motion.div
              key={module.href}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={createPageUrl(module.href)}>
                <div className="group relative bg-white rounded-2xl border border-slate-200 p-6 hover:border-slate-300 hover:shadow-xl transition-all duration-300 h-full">
                  <div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${module.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  >
                    <module.icon className="w-7 h-7 text-white" />
                  </div>

                  <h3 className="text-xl font-semibold text-slate-900 mb-2 group-hover:text-red-700 transition-colors">
                    {module.title}
                  </h3>

                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    {module.description}
                  </p>

                  <div className="flex items-center text-sm font-medium text-red-600 group-hover:text-red-700">
                    Przejdź
                    <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Info Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-semibold mb-2">
                Potrzebujesz pomocy?
              </h3>
              <p className="text-slate-300">
                Umów się na bezpłatną konsultację telefoniczną z naszym
                ekspertem
              </p>
            </div>
            <Link
              to={createPageUrl("Konsultacje")}
              className="bg-white text-slate-900 px-6 py-3 rounded-xl font-medium hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              Zarezerwuj termin
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
