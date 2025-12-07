import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Languages,
  Sparkles,
  Copy,
  Check,
  ArrowRight,
  FileText,
  Loader2,
  Lightbulb,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Tlumacz() {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [keyTerms, setKeyTerms] = useState([]);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setIsTranslating(true);
    setTranslatedText("");
    setKeyTerms([]);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Jesteś ekspertem od upraszczania języka urzędowego i prawnego. Twoim zadaniem jest przetłumaczenie oficjalnego tekstu na prosty, zrozumiały język, zachowując sens prawny.

TEKST DO PRZETŁUMACZENIA:
${inputText}

Przetłumacz ten tekst na prosty, zrozumiały język:
1. Zamień skomplikowane zwroty urzędowe na proste słowa
2. Rozbij długie zdania na krótsze
3. Wyjaśnij terminy prawne w nawiasach
4. Zachowaj kluczowe informacje i sens prawny
5. Użyj języka, który zrozumie każdy obywatel

Dodatkowo zidentyfikuj kluczowe terminy prawne użyte w tekście i krótko je wyjaśnij.`,
      response_json_schema: {
        type: "object",
        properties: {
          przetlumaczony_tekst: {
            type: "string",
            description: "Tekst przetłumaczony na prosty język",
          },
          kluczowe_terminy: {
            type: "array",
            items: {
              type: "object",
              properties: {
                termin: { type: "string" },
                wyjasnienie: { type: "string" },
              },
            },
            description: "Lista kluczowych terminów z wyjaśnieniami",
          },
        },
      },
    });

    setTranslatedText(result.przetlumaczony_tekst);
    setKeyTerms(result.kluczowe_terminy || []);
    setIsTranslating(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exampleTexts = [
    {
      title: "Wezwanie do zapłaty",
      text: "Niniejszym wzywamy Państwa do uregulowania zaległych należności wynikających z tytułu wykonania usług określonych w umowie z dnia 15.03.2024 r., opiewających na kwotę 1500,00 PLN (słownie: jeden tysiąc pięćset złotych 00/100) w terminie 14 dni od daty otrzymania niniejszego pisma, pod rygorem skierowania sprawy na drogę postępowania sądowego.",
    },
    {
      title: "Decyzja administracyjna",
      text: "Na podstawie art. 104 ustawy z dnia 14 czerwca 1960 r. Kodeks postępowania administracyjnego (t.j. Dz.U. z 2023 r. poz. 775 ze zm.), po rozpatrzeniu wniosku z dnia 01.12.2024 r. o wydanie zaświadczenia o niezaleganiu w podatkach, orzeka się o odmowie wydania wnioskowanego zaświadczenia z uwagi na istniejące zaległości podatkowe.",
    },
    {
      title: "Pouczenie o prawach",
      text: "Stronie przysługuje prawo do wniesienia odwołania od niniejszej decyzji do Samorządowego Kolegium Odwoławczego za pośrednictwem organu, który wydał decyzję, w terminie 14 dni od dnia doręczenia decyzji. W trakcie biegu terminu do wniesienia odwołania strona może zrzec się prawa do wniesienia odwołania.",
    },
  ];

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
              <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-violet-700 rounded-xl flex items-center justify-center">
                <Languages className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Tłumacz dokumentów
                </h1>
                <p className="text-sm text-slate-500">
                  Uprość język urzędowy za pomocą AI
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Przykłady */}
        <div className="mb-6">
          <p className="text-sm text-slate-500 mb-3">
            Wypróbuj z przykładowym tekstem:
          </p>
          <div className="flex flex-wrap gap-2">
            {exampleTexts.map((example, index) => (
              <button
                key={index}
                onClick={() => setInputText(example.text)}
                className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
              >
                <FileText className="w-4 h-4 inline mr-2" />
                {example.title}
              </button>
            ))}
          </div>
        </div>

        {/* Translator */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Tekst urzędowy</h3>
              <span className="text-xs text-slate-400">
                {inputText.length} znaków
              </span>
            </div>
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Wklej tutaj tekst urzędowy, który chcesz uprościć..."
              className="min-h-[300px] resize-none border-0 p-0 focus-visible:ring-0 text-slate-700"
            />
          </div>

          {/* Output */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Prosty język</h3>
              {translatedText && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="text-slate-500"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-1 text-green-600" />
                      Skopiowano
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1" />
                      Kopiuj
                    </>
                  )}
                </Button>
              )}
            </div>

            <div className="min-h-[300px]">
              {isTranslating ? (
                <div className="flex flex-col items-center justify-center h-full py-12">
                  <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 text-white animate-pulse" />
                  </div>
                  <p className="text-slate-600">Tłumaczę tekst...</p>
                </div>
              ) : translatedText ? (
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {translatedText}
                </p>
              ) : (
                <div className="flex flex-col items-center justify-center h-full py-12 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <ArrowRight className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500">
                    Tutaj pojawi się uproszczony tekst
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Translate button */}
        <div className="flex justify-center mt-6">
          <Button
            onClick={handleTranslate}
            disabled={!inputText.trim() || isTranslating}
            size="lg"
            className="bg-violet-600 hover:bg-violet-700 px-8"
          >
            {isTranslating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Tłumaczę...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Przetłumacz na prosty język
              </>
            )}
          </Button>
        </div>

        {/* Key terms */}
        <AnimatePresence>
          {keyTerms.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 bg-amber-50 rounded-2xl border border-amber-200 p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-amber-600" />
                <h3 className="font-semibold text-amber-900">
                  Słowniczek terminów prawnych
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {keyTerms.map((term, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-xl p-4 border border-amber-100"
                  >
                    <h4 className="font-medium text-slate-900 mb-1">
                      {term.termin}
                    </h4>
                    <p className="text-sm text-slate-600">{term.wyjasnienie}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
