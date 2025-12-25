"use client"

import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Separator } from "@/components/ui/separator"

type Category = "exhaust" | "wheels" | "suspension"

const categoryLabel: Record<Category, string> = {
  exhaust: "Abgasanlage",
  wheels: "Felgen",
  suspension: "Fahrwerk",
}

export default function Home() {
  const [car, setCar] = useState("")
  const [category, setCategory] = useState<Category>("exhaust")
  const [query, setQuery] = useState("")

  // Advanced (optional)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [budgetCHF, setBudgetCHF] = useState("")
  const [mustBeCHLegal, setMustBeCHLegal] = useState(true)
  const [opf, setOpf] = useState<"unknown" | "yes" | "no">("unknown")
  const [wheelSize, setWheelSize] = useState("") // z.B. 19 / 20
  const [wheelWidth, setWheelWidth] = useState("")
  const [wheelET, setWheelET] = useState("")
  const [wheelPCD, setWheelPCD] = useState("")
  const [wheelCB, setWheelCB] = useState("")
  const [wheelColor, setWheelColor] = useState("")
  const [loweringMm, setLoweringMm] = useState("") // z.B. 30-45

  const [reply, setReply] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const placeholders = useMemo(() => {
    if (category === "exhaust") {
      return {
        query: "z.B. Milltek / Klappe / catback / leiser / OPF kompatibel",
        hint: "Tipp: Schreib Marke + ob Klappe/OPF relevant ist.",
      }
    }
    if (category === "wheels") {
      return {
        query: "z.B. 20 Zoll, concave, schwarz, Budget 2500, OEM+ Look",
        hint: "Tipp: Zoll + Stil (concave/mesh) hilft extrem.",
      }
    }
    return {
      query: "z.B. KW V3 / komfortabel / daily / 30–40mm tiefer",
      hint: "Tipp: Sag ob Daily oder Track und wie tief du willst.",
    }
  }, [category])

  const buildMessage = () => {
    const lines = [
      `Fahrzeug: ${car}`,
      `Kategorie: ${categoryLabel[category]}`,
      `Wunsch: ${query}`,
    ]

    // Advanced nur hinzufügen, wenn irgendwas gesetzt ist
    const adv: string[] = []
    if (budgetCHF.trim()) adv.push(`Budget: ${budgetCHF} CHF`)
    adv.push(`Schweiz legal bevorzugt: ${mustBeCHLegal ? "Ja" : "Egal"}`)

    if (category === "exhaust") {
      if (opf !== "unknown") adv.push(`OPF/GPF: ${opf === "yes" ? "Ja" : "Nein"}`)
    }
    if (category === "wheels") {
      if (wheelSize.trim()) adv.push(`Zoll: ${wheelSize}`)
    }
    if (category === "suspension") {
      if (loweringMm.trim()) adv.push(`Tieferlegung: ${loweringMm} mm`)
    }

    if (adv.some(Boolean)) {
      lines.push(`Details: ${adv.join(" | ")}`)
    }

    return lines.join("\n")
  }

  const handleCheck = async () => {
    setLoading(true)
    setError(null)
    setReply("")

    try {
      const message = buildMessage()

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      })

      const text = await res.text()
      let data: any = {}
      try {
        data = JSON.parse(text)
      } catch { }

      if (!res.ok) throw new Error(data?.error || text.slice(0, 200))

      setReply(data.reply ?? text)
    } catch (e: any) {
      setError(e?.message ?? "Unbekannter Fehler")
    } finally {
      setLoading(false)
    }
  }

  const canSubmit = car.trim().length > 0 && query.trim().length > 0

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 text-slate-900 flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl p-6 space-y-6 bg-white border border-slate-200 shadow-xl rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold">🇨🇭 PartPilot</span>
          <span className="text-sm text-slate-500">Tuning. Fitment. Legalität.</span>
        </div>

        {/* Kategorie-Chips */}
        <div className="space-y-2">
          <Label>Kategorie</Label>
          <ToggleGroup
            type="single"
            value={category}
            onValueChange={(v) => v && setCategory(v as Category)}
            className="justify-start flex-wrap"
          >
            <ToggleGroupItem value="exhaust">Abgasanlage</ToggleGroupItem>
            <ToggleGroupItem value="wheels">Felgen</ToggleGroupItem>
            <ToggleGroupItem value="suspension">Fahrwerk</ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Fahrzeug */}
        <div className="space-y-2">
          <Label htmlFor="car">Fahrzeug</Label>
          <Input
            id="car"
            name="car"
            value={car}
            onChange={(e) => setCar(e.target.value)}
            placeholder="z.B. Audi S5 Coupé 2017 (B9) 3.0TFSI"
            className="bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Suche */}
        <div className="space-y-2">
          <Label htmlFor="query">Was genau suchst du?</Label>
          <Input
            id="query"
            name="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholders.query}
            className="bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === "Enter" && canSubmit && !loading) handleCheck()
            }}
          />
          <p className="text-xs text-slate-500">{placeholders.hint}</p>
        </div>

        {/* Advanced */}
        <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
          <CollapsibleTrigger className="text-sm text-slate-600 hover:text-slate-900 underline underline-offset-4">
            {advancedOpen ? "Advanced ausblenden" : "Advanced anzeigen"}
          </CollapsibleTrigger>

          <CollapsibleContent className="mt-4 space-y-4">
            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Budget (CHF)</Label>
                <Input
                  id="budget"
                  name="budget"
                  value={budgetCHF}
                  onChange={(e) => setBudgetCHF(e.target.value)}
                  placeholder="z.B. 2500"
                  className="bg-white border-slate-300"
                />
              </div>

              <div className="space-y-2">
                <Label>Schweiz legal bevorzugt</Label>
                <ToggleGroup
                  type="single"
                  value={mustBeCHLegal ? "yes" : "no"}
                  onValueChange={(v) => v && setMustBeCHLegal(v === "yes")}
                  className="justify-start"
                >
                  <ToggleGroupItem value="yes">Ja</ToggleGroupItem>
                  <ToggleGroupItem value="no">Egal</ToggleGroupItem>
                </ToggleGroup>
              </div>

              {category === "exhaust" && (
                <div className="space-y-2 md:col-span-2">
                  <Label>OPF/GPF</Label>
                  <ToggleGroup
                    type="single"
                    value={opf}
                    onValueChange={(v) => v && setOpf(v as any)}
                    className="justify-start flex-wrap"
                  >
                    <ToggleGroupItem value="unknown">Unklar</ToggleGroupItem>
                    <ToggleGroupItem value="yes">Ja</ToggleGroupItem>
                    <ToggleGroupItem value="no">Nein</ToggleGroupItem>
                  </ToggleGroup>
                </div>
              )}

              {category === "wheels" && (
                <div className="space-y-4 md:col-span-2">
                  <Label>Felgen Preset</Label>

                  {/* Presets */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                    <div className="text-xs text-slate-500 mb-2">
                      Wähle ein Preset – PartPilot ergänzt automatisch typische Werte.
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setWheelSize("19")
                          setQuery((q) => q || "OEM+ Look, alltagstauglich, sauberer Fit")
                        }}
                        className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-100 text-sm"
                      >
                        OEM+ Daily
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setWheelSize("20")
                          setQuery((q) => q || "concave / mesh, aggressiver Look")
                        }}
                        className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-100 text-sm"
                      >
                        Aggressive
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setWheelSize("19")
                          setQuery((q) => q || "leicht, flow-formed, Track-orientiert")
                        }}
                        className="px-3 py-2 rounded-lg border bg-white hover:bg-slate-100 text-sm"
                      >
                        Track
                      </button>
                    </div>
                  </div>

                  {/* Fitment Felder */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="wheelSize">Zoll</Label>
                      <Input
                        id="wheelSize"
                        name="wheelSize"
                        value={wheelSize}
                        onChange={(e) => setWheelSize(e.target.value)}
                        placeholder="z.B. 19 oder 20"
                        className="bg-white border-slate-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="wheelWidth">Breite (J)</Label>
                      <Input
                        id="wheelWidth"
                        name="wheelWidth"
                        value={wheelWidth}
                        onChange={(e) => setWheelWidth(e.target.value)}
                        placeholder="z.B. 8.5"
                        className="bg-white border-slate-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="wheelET">Einpresstiefe (ET)</Label>
                      <Input
                        id="wheelET"
                        name="wheelET"
                        value={wheelET}
                        onChange={(e) => setWheelET(e.target.value)}
                        placeholder="z.B. 35"
                        className="bg-white border-slate-300"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="wheelPCD">Lochkreis (PCD)</Label>
                      <Input
                        id="wheelPCD"
                        name="wheelPCD"
                        value={wheelPCD}
                        onChange={(e) => setWheelPCD(e.target.value)}
                        placeholder="z.B. 5x112"
                        className="bg-white border-slate-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="wheelCB">Nabenzentrierung (CB)</Label>
                      <Input
                        id="wheelCB"
                        name="wheelCB"
                        value={wheelCB}
                        onChange={(e) => setWheelCB(e.target.value)}
                        placeholder="z.B. 66.6"
                        className="bg-white border-slate-300"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="wheelColor">Farbe / Stil</Label>
                      <Input
                        id="wheelColor"
                        name="wheelColor"
                        value={wheelColor}
                        onChange={(e) => setWheelColor(e.target.value)}
                        placeholder="z.B. schwarz matt, bronze, silber"
                        className="bg-white border-slate-300"
                      />
                    </div>
                  </div>

                  <p className="text-xs text-slate-500">
                    Tipp: Wenn Werte fehlen, schlägt PartPilot OEM-sichere Kombinationen vor und markiert sie als 🟡 PRÜFEN.
                  </p>
                </div>
              )}



              {category === "suspension" && (
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="lowering">Tieferlegung (mm)</Label>
                  <Input
                    id="lowering"
                    name="lowering"
                    value={loweringMm}
                    onChange={(e) => setLoweringMm(e.target.value)}
                    placeholder="z.B. 30–40"
                    className="bg-white border-slate-300"
                  />
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* CTA */}
        <div className="flex items-center gap-3">
          <Button
            onClick={handleCheck}
            disabled={!canSubmit || loading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {loading ? "…" : "Check"}
          </Button>
          <span className="text-xs text-slate-500">
            {canSubmit ? "Tipp: Enter funktioniert auch." : "Fahrzeug + Wunsch ausfüllen."}
          </span>
        </div>

        {/* Output */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {reply && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">Legalitäts-Check</span>
              {reply.includes("🟢") && (
                <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm">🟢 Legal</span>
              )}
              {reply.includes("🟡") && (
                <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-sm">🟡 Prüfen</span>
              )}
              {reply.includes("🔴") && (
                <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm">🔴 MFK Risiko</span>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-slate-800 whitespace-pre-wrap">
              {reply}
            </div>
          </div>
        )}
      </Card>
    </main>
  )
}
