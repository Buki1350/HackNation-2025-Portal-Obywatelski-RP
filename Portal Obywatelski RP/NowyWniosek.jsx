import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  FileText,
  Send,
  Sparkles,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import WniosekForm from "@/components/forms/WniosekForm";
import AIVerificationResult from "@/components/forms/AIVerificationResult";

export default function NowyWniosek() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [verificationResult, setVerificationResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.imie_nazwisko?.trim()) {
      newErrors.imie_nazwisko = "Pole wymagane";
    }
    if (!formData.email?.trim()) {
      newErrors.email = "Pole wymagane";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Nieprawidłowy format e-mail";
    }
    if (!formData.adres?.trim()) {
      newErrors.adres = "Pole wymagane";
    }
    if (!formData.typ_zgloszenia) {
      newErrors.typ_zgloszenia = "Wybierz typ zgłoszenia";
    }
    if (!formData.temat?.trim()) {
      newErrors.temat = "Pole wymagane";
    }
    if (!formData.tresc?.trim()) {
      newErrors.tresc = "Pole wymagane";
    } else if (formData.tresc.trim().length < 50) {
      newErrors.tresc = "Treść zgłoszenia powinna zawierać minimum 50 znaków";
    }
    if (!formData.zgoda_rodo) {
      newErrors.zgoda_rodo = "Zgoda jest wymagana";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleVerify = async () => {
    if (!validateForm()) return;

    setIsVerifying(true);
    setVerificationResult(null);

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Jesteś ekspertem od weryfikacji wniosków obywatelskich składanych do Kancelarii Prezesa Rady Ministrów.

Przeanalizuj poniższy wniosek i oceń jego poprawność:

TYP ZGŁOSZENIA: ${formData.typ_zgloszenia}
TEMAT: ${formData.temat}
TREŚĆ: ${formData.tresc}
UWAGI: ${formData.uwagi || "Brak"}

Sprawdź:
1. Czy treść jest jasna i zrozumiała?
2. Czy wniosek zawiera konkretne żądanie lub opisuje konkretny problem?
3. Czy nie ma błędów logicznych lub sprzeczności?
4. Czy język jest odpowiedni do oficjalnego pisma?
5. Czy wniosek jest kompletny i zawiera wszystkie niezbędne informacje?
6. Czy temat odpowiada treści wniosku?

Odpowiedz w formacie JSON.`,
      response_json_schema: {
        type: "object",
        properties: {
          poprawny: {
            type: "boolean",
            description: "Czy wniosek jest poprawny i gotowy do złożenia",
          },
          ocena_ogolna: {
            type: "string",
            description: "Krótka ogólna ocena wniosku",
          },
          bledy: {
            type: "array",
            items: { type: "string" },
            description: "Lista wykrytych błędów i problemów",
          },
          sugestie: {
            type: "array",
            items: { type: "string" },
            description: "Lista sugestii ulepszenia wniosku",
          },
          poprawiona_tresc: {
            type: "string",
            description:
              "Zaproponowana poprawiona wersja treści (tylko jeśli są istotne błędy)",
          },
        },
      },
    });

    setVerificationResult(result);
    setIsVerifying(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    await base44.entities.Wniosek.create({
      ...formData,
      status: "nowy",
      etap_dni_pozostalo: 30,
      wynik_weryfikacji_ai: verificationResult,
      wiadomosci: [],
    });

    setSubmitted(true);
    setIsSubmitting(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md text-center"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Wniosek złożony!
          </h2>
          <p className="text-slate-600 mb-6">
            Twój wniosek został pomyślnie zarejestrowany. Możesz śledzić jego
            status w sekcji "Moje wnioski".
          </p>
          <div className="flex flex-col gap-3">
            <Button
              onClick={() => navigate(createPageUrl("MojeWnioski"))}
              className="bg-slate-900 hover:bg-slate-800"
            >
              Przejdź do moich wniosków
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSubmitted(false);
                setFormData({});
                setVerificationResult(null);
              }}
            >
              Złóż kolejny wniosek
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link
              to={createPageUrl("Home")}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">
                  Formularz zgłoszeniowy
                </h1>
                <p className="text-sm text-slate-500">
                  Skarga lub wniosek obywatelski
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formularz */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">
              <WniosekForm
                formData={formData}
                setFormData={setFormData}
                errors={errors}
              />

              {/* Przyciski akcji */}
              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleVerify}
                  disabled={isVerifying || isSubmitting}
                  variant="outline"
                  className="flex-1 h-12"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Weryfikacja...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Zweryfikuj z AI
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleSubmit}
                  disabled={isVerifying || isSubmitting}
                  className="flex-1 h-12 bg-red-600 hover:bg-red-700"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Wysyłanie...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Złóż wniosek
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Panel boczny z weryfikacją AI */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {isVerifying || verificationResult ? (
                <AIVerificationResult
                  result={verificationResult}
                  isLoading={isVerifying}
                />
              ) : (
                <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-violet-200 p-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    Weryfikacja AI
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Przed złożeniem wniosku możesz sprawdzić jego poprawność
                    przy pomocy sztucznej inteligencji. AI przeanalizuje treść i
                    wskaże ewentualne błędy lub niejasności.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
