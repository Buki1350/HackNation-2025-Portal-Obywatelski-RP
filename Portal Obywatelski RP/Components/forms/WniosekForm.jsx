import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react";

export default function WniosekForm({ formData, setFormData, errors = {} }) {
  const [showRodo, setShowRodo] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      {/* Sekcja: Dane osoby zgłaszającej */}
      <section>
        <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
          Dane osoby zgłaszającej
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="imie_nazwisko" className="text-slate-700">
              Imię i nazwisko <span className="text-red-600">*</span>
            </Label>
            <Input
              id="imie_nazwisko"
              value={formData.imie_nazwisko || ""}
              onChange={(e) => handleChange("imie_nazwisko", e.target.value)}
              placeholder="Wpisz imię i nazwisko"
              className={errors.imie_nazwisko ? "border-red-500" : ""}
            />
            {errors.imie_nazwisko && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.imie_nazwisko}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-700">
              Adres e-mail <span className="text-red-600">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Wpisz adres e-mail"
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="adres" className="text-slate-700">
              Adres <span className="text-red-600">*</span>
            </Label>
            <Input
              id="adres"
              value={formData.adres || ""}
              onChange={(e) => handleChange("adres", e.target.value)}
              placeholder="Wpisz adres zamieszkania"
              className={errors.adres ? "border-red-500" : ""}
            />
            {errors.adres && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.adres}
              </p>
            )}
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="dane_kontaktowe" className="text-slate-700">
              Dodatkowe dane kontaktowe
            </Label>
            <Input
              id="dane_kontaktowe"
              value={formData.dane_kontaktowe || ""}
              onChange={(e) => handleChange("dane_kontaktowe", e.target.value)}
              placeholder="Numer telefonu lub inne dane kontaktowe"
            />
          </div>
        </div>
      </section>

      {/* Sekcja: Zgłaszana sprawa */}
      <section>
        <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
          Zgłaszana sprawa
        </h3>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="typ_zgloszenia" className="text-slate-700">
              Zgłoszenie jest <span className="text-red-600">*</span>
            </Label>
            <Select
              value={formData.typ_zgloszenia || ""}
              onValueChange={(value) => handleChange("typ_zgloszenia", value)}
            >
              <SelectTrigger
                className={errors.typ_zgloszenia ? "border-red-500" : ""}
              >
                <SelectValue placeholder="Wybierz typ zgłoszenia" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skarga">Skarga</SelectItem>
                <SelectItem value="wniosek">Wniosek</SelectItem>
                <SelectItem value="petycja">Petycja</SelectItem>
                <SelectItem value="zapytanie">Zapytanie</SelectItem>
              </SelectContent>
            </Select>
            {errors.typ_zgloszenia && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.typ_zgloszenia}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="temat" className="text-slate-700">
              Temat zgłoszenia <span className="text-red-600">*</span>
            </Label>
            <Input
              id="temat"
              value={formData.temat || ""}
              onChange={(e) => handleChange("temat", e.target.value)}
              placeholder="Wpisz temat zgłoszenia"
              className={errors.temat ? "border-red-500" : ""}
            />
            {errors.temat && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.temat}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tresc" className="text-slate-700">
              Treść zgłoszenia <span className="text-red-600">*</span>
            </Label>
            <Textarea
              id="tresc"
              value={formData.tresc || ""}
              onChange={(e) => handleChange("tresc", e.target.value)}
              placeholder="Szczegółowo opisz sprawę, którą chcesz zgłosić..."
              rows={8}
              className={errors.tresc ? "border-red-500" : ""}
            />
            {errors.tresc && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.tresc}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="uwagi" className="text-slate-700">
              Uwagi
            </Label>
            <Textarea
              id="uwagi"
              value={formData.uwagi || ""}
              onChange={(e) => handleChange("uwagi", e.target.value)}
              placeholder="Dodatkowe uwagi (opcjonalnie)"
              rows={3}
            />
          </div>
        </div>
      </section>

      {/* Klauzula RODO */}
      <section>
        <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-slate-200">
          Klauzula informacyjna
        </h3>

        <div className="bg-slate-50 rounded-xl p-4">
          <button
            type="button"
            onClick={() => setShowRodo(!showRodo)}
            className="flex items-center justify-between w-full text-left"
          >
            <span className="font-medium text-slate-700">
              Informacje dotyczące przetwarzania danych osobowych
            </span>
            {showRodo ? (
              <ChevronUp className="w-5 h-5 text-slate-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500" />
            )}
          </button>

          {showRodo && (
            <div className="mt-4 text-sm text-slate-600 space-y-4">
              <div>
                <h4 className="font-medium text-slate-700 mb-1">
                  Administrator danych osobowych
                </h4>
                <p>
                  Administratorem danych osobowych jest Kancelaria Prezesa Rady
                  Ministrów, Aleje Ujazdowskie 1/3, 00-583 Warszawa, e-mail:
                  AD@kprm.gov.pl.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-1">
                  Inspektor Ochrony Danych
                </h4>
                <p>
                  Dane kontaktowe: Inspektor Ochrony Danych, Kancelaria Prezesa
                  Rady Ministrów, Aleje Ujazdowskie 1/3, 00-583 Warszawa,
                  e-mail: IOD@kprm.gov.pl.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-1">
                  Cel przetwarzania
                </h4>
                <p>
                  Pani/Pana dane osobowe są przetwarzane w celu rozpatrywania i
                  załatwiania korespondencji wpływającej do KPRM. Podstawą
                  prawną jest obowiązek prawny spoczywający na administratorze,
                  wynikający z przepisów o postępowaniu administracyjnym i
                  petycjach.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-1">
                  Okres przetwarzania
                </h4>
                <p>
                  Dane osobowe będą przetwarzane przez okres rozpatrywania i
                  załatwienia korespondencji oraz po ich załatwieniu zgodnie z
                  przepisami dotyczącymi archiwizacji.
                </p>
              </div>

              <div>
                <h4 className="font-medium text-slate-700 mb-1">
                  Prawa osoby, której dane dotyczą
                </h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>Prawo dostępu do swoich danych osobowych</li>
                  <li>Prawo do sprostowania danych</li>
                  <li>Prawo do ograniczenia przetwarzania</li>
                  <li>
                    Prawo do przeniesienia danych do innego administratora
                  </li>
                  <li>Prawo do wniesienia skargi do Prezesa UODO</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-start gap-3">
          <Checkbox
            id="zgoda_rodo"
            checked={formData.zgoda_rodo || false}
            onCheckedChange={(checked) => handleChange("zgoda_rodo", checked)}
            className={errors.zgoda_rodo ? "border-red-500" : ""}
          />
          <div>
            <Label
              htmlFor="zgoda_rodo"
              className="text-slate-700 cursor-pointer leading-relaxed"
            >
              Zapoznałem/am się z klauzulą informacyjną i wyrażam zgodę na
              przetwarzanie moich danych osobowych w celu rozpatrzenia
              zgłoszenia <span className="text-red-600">*</span>
            </Label>
            {errors.zgoda_rodo && (
              <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                <AlertCircle className="w-4 h-4" />
                {errors.zgoda_rodo}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
