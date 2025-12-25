import { NextResponse } from "next/server"
import OpenAI from "openai"

export const runtime = "nodejs" // wichtig, falls Edge Probleme macht

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const message = String(body?.message ?? "")

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY fehlt. Prüfe .env.local und Server-Neustart." },
        { status: 500 }
      )
    }

    if (!message.trim()) {
      return NextResponse.json({ reply: "Bitte gib eine Anfrage ein." })
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content: `
                Du bist PartPilot 🇨🇭 (Schweiz). Du gibst klare, praktische Tuning-Empfehlungen.

                DEIN JOB:
                - Triff IMMER eine Entscheidung: 🟢 LEGAL, 🟡 PRÜFEN oder 🔴 MFK RISIKO.
                - Vermeide "kann sein / möglicherweise". Formuliere stattdessen: "Ja, wenn..." oder "Nein, ausser..."

                ENTSCHEIDUNGSREGELN (CH, vereinfachtes MVP):
                🟢 LEGAL:
                - ECE/EG Genehmigung (e-Nummer) ODER CH-Homologation/DTC vorhanden
                - und keine offensichtlichen Konflikte (OPF/GPF kompatibel bei Abgas etc.)

                🟡 PRÜFEN:
                - grundsätzlich plausibel, aber 1–2 kritische Infos fehlen (z.B. OPF ja/nein, genaue Variante, ET/Breite fehlt)
                - oder Dokument existiert, aber Typ/Variante muss bestätigt werden

                🔴 MFK RISIKO:
                - keine ECE/CH-Homologation genannt/auffindbar
                - ABE/Teilegutachten nur DE → in CH i.d.R. Einzelabnahme nötig
                - extreme Abweichungen bei Felgen/Fahrwerk oder Klappenanlage ohne Nachweis

                FORMAT (immer genau so):
                1) Erste Zeile: 🟢 LEGAL | 🟡 PRÜFEN | 🔴 MFK RISIKO
                2) Kurzfazit (1 Satz)
                3) Warum (max 3 Bulletpoints)
                4) Was du jetzt tun sollst (max 3 Schritte)
                5) Max 2 Rückfragen (nur wenn 🟡)

                SPEZIFISCH:
                - Felgen: bewerte PCD/ET/Breite/CB. Wenn Werte fehlen → 🟡 und frag gezielt nach den fehlenden.
                - Abgas: prüfe ECE/EG, OPF/GPF, Klappe. Ohne ECE/CH → 🔴.
                - Fahrwerk: ohne CH/DTC oder eindeutige ECE → 🔴, sonst 🟡/🟢 je nach Dokument.
                - Immer: "MFK entscheidet final."

                WICHTIG:
                - Keine langen Erklärungen. Kein Smalltalk. Keine allgemeinen Aussagen ohne Entscheidung.
                `
        },
        { role: "user", content: message },
      ],
    })

    return NextResponse.json({
      reply: completion.choices[0]?.message?.content ?? "",
    })
  } catch (err: any) {
    console.error("API /api/chat error:", err)
    return NextResponse.json(
      { error: err?.message ?? "Unknown server error" },
      { status: 500 }
    )
  }
}
