import React from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  FileText,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";

export default function AIVerificationResult({ result, isLoading }) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Weryfikacja AI w toku...
            </h3>
            <p className="text-slate-500 text-sm">
              Analizuję treść Twojego wniosku
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-4 bg-slate-100 rounded animate-pulse"
              style={{ width: `${100 - i * 20}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!result) return null;

  const getStatusConfig = () => {
    if (result.poprawny) {
      return {
        icon: CheckCircle2,
        color: "from-emerald-500 to-green-600",
        bgColor: "bg-emerald-50",
        textColor: "text-emerald-700",
        borderColor: "border-emerald-200",
        title: "Wniosek poprawny",
        subtitle: "Formularz został prawidłowo wypełniony",
      };
    } else if (result.bledy?.length > 2) {
      return {
        icon: XCircle,
        color: "from-red-500 to-red-600",
        bgColor: "bg-red-50",
        textColor: "text-red-700",
        borderColor: "border-red-200",
        title: "Wykryto poważne problemy",
        subtitle: "Proszę poprawić zaznaczone błędy przed złożeniem",
      };
    } else {
      return {
        icon: AlertTriangle,
        color: "from-amber-500 to-orange-600",
        bgColor: "bg-amber-50",
        textColor: "text-amber-700",
        borderColor: "border-amber-200",
        title: "Wniosek wymaga poprawek",
        subtitle: "Znaleziono drobne uwagi do treści",
      };
    }
  };

  const status = getStatusConfig();
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-2xl border ${status.borderColor} overflow-hidden`}
    >
      {/* Header */}
      <div className={`${status.bgColor} p-6 border-b ${status.borderColor}`}>
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 bg-gradient-to-br ${status.color} rounded-xl flex items-center justify-center shadow-lg`}
          >
            <StatusIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h3 className={`text-xl font-semibold ${status.textColor}`}>
              {status.title}
            </h3>
            <p className="text-slate-600 text-sm">{status.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Ocena ogólna */}
        {result.ocena_ogolna && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-slate-500" />
              <h4 className="font-semibold text-slate-900">Ocena ogólna</h4>
            </div>
            <p className="text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-4">
              {result.ocena_ogolna}
            </p>
          </div>
        )}

        {/* Błędy */}
        {result.bledy && result.bledy.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h4 className="font-semibold text-slate-900">Wykryte problemy</h4>
            </div>
            <ul className="space-y-2">
              {result.bledy.map((blad, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 bg-red-50 rounded-xl p-4 text-red-700"
                >
                  <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <span>{blad}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Sugestie */}
        {result.sugestie && result.sugestie.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <h4 className="font-semibold text-slate-900">
                Sugestie ulepszenia
              </h4>
            </div>
            <ul className="space-y-2">
              {result.sugestie.map((sugestia, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 bg-amber-50 rounded-xl p-4 text-amber-700"
                >
                  <Lightbulb className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <span>{sugestia}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Poprawiona treść */}
        {result.poprawiona_tresc && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              <h4 className="font-semibold text-slate-900">Sugerowana treść</h4>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                {result.poprawiona_tresc}
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
