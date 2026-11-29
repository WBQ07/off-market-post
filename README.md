# Off-Market Post

**Wpisz, czego szuka Twój klient, a AI napisze trzy wersje posta do grup na Facebooku, osobno dla pośredników i dla właścicieli działek. Obok dostajesz gotową grafikę 1080×1080 do pobrania.**

🔗 Demo: https://off-market-post.vercel.app

![CI](https://github.com/WBQ07/off-market-post/actions/workflows/ci.yml/badge.svg)

---

## Problem

Przy researchu gruntów inwestycyjnych najlepsze działki często nie są wystawione na portalach. Trzeba do nich dotrzeć przez grupy pośredników i właścicieli, a każda grupa potrzebuje innego tekstu: pośrednikom piszesz o współpracy i prowizji, właścicielom prosto i bez żargonu. Pisanie kilku wersji i robienie grafiki za każdym razem zabiera czas, który powinien iść na rozmowy.

## Co robi

- Formularz kryteriów: lokalizacja i promień, typ gruntu, powierzchnia, budżet, media, podpis.
- **Gemini** pisze 3 różne wersje posta pod wybraną grupę odbiorców. Treść kryteriów trafia do modelu jako dane, a odpowiedź jest walidowana i przycinana.
- Bez AI działają szablony, więc narzędzie nie przestaje działać, gdy API jest niedostępne.
- Grafika rysowana w przeglądarce (canvas), nagłówek zmienia się po kliknięciu wersji posta. Eksport do PNG.

## Stack

React 19 + TypeScript + Vite, Tailwind CSS 4, funkcja serverless na Vercelu (`/api/posts`), Gemini API (Google AI Studio). Testy: Vitest. CI: GitHub Actions.

## Uruchomienie

```bash
npm install
npm test
npx vercel dev
```

Zmienna: `GEMINI_API_KEY` (opcjonalnie `LLM_MODEL`).

## Jak powstał

Zbudowany w ok. 30 minut z pomocą AI (Claude), pod realne zadanie: szukanie gruntów off-market pod Poznaniem dla klienta inwestycyjnego. Uzupełnia [Działka Check](https://github.com/WBQ07/dzialka-check): ten projekt pomaga znaleźć działki, tamten szybko je ocenia.

---

Wiktor Bernat
