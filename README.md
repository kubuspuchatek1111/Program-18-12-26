# Kontrapunkt — program egzaminacyjny

Kreatywna, jednostronicowa witryna przedstawiająca program egzaminu muzycznego w dwóch głosach:

- **Głos I** — *Sarabanda d-moll* Georga Friedricha Händla (HWV 437, z IV Suity klawesynowej)
- **Głos II** — *XVI Etiuda* Fryderyka Chopina (na fortepian)

Styl nawiązuje do drukowanego programu koncertowego: ciepły papier, atramentowa czerń, jeden vermilionowy akcent, ostre krawędzie i włoskowate linie zamiast cieni.

Motywem przewodnim jest **kontrapunkt**: powściągliwa, dostojna sarabanda spotyka się z porywczą, wirtuozowską etiudą. Strona jest w pełni statyczna (HTML + CSS + JavaScript), nie wymaga budowania ani instalowania zależności.

## Jak otworzyć

1. Otwórz `index.html` w nowoczesnej przeglądarce (Chrome, Safari, Firefox, Edge).
2. Albo uruchom lokalny serwer w katalogu projektu:

   ```bash
   python3 -m http.server 4173
   ```

   i wejdź pod `http://localhost:4173`.

Strona korzysta z fontów self-hostowanych (`assets/fonts/`), więc działa również bez internetu. Linki zewnętrzne (YouTube, NIFC) wymagają oczywiście połączenia.

## Co znajdziesz na stronie

| Sekcja | Co robi |
| --- | --- |
| **Hero** | Podzielony na dwa panele plakat: papierowy Händla i vermilionowy Chopina, z atramentową pieczęcią „&” na styku. |
| **Pasek haseł** | Statyczny, atramentowy pas z hasłami programu (bez przewijania). |
| **Idea** | „Najpierw ciężar ciszy. Potem ogień ruchu.” + animowany rysunek dwóch fal (wolnej i szybkiej). |
| **Program** | Dwie duże karty utworów: opis, najważniejsze fakty, „w jednym zdaniu” i linki. |
| **Kontrast** | Pięć cech (ekspresja, puls, faktura, barwa, napięcie) na umownej skali z dwoma punktami. |
| **Puls** | Interaktywna zabawa rytmem: dźwięki syntezowane na żywo w przeglądarce (Web Audio), bez nagrań. Händel — 3 uderzenia, ok. 64 BPM; Chopin — 16 szesnastek, ok. 132 BPM. |
| **Notatki** | Trzy krótkie notatki wykonawcy (oddech, precyzja, napięcie) i cytat-podsumowanie. |
| **Finał** |„Teraz zostaje już tylko zagrać.”, przycisk druku i powrót na górę. |

### Interakcje

- Przyklejający się nagłówek po przewinięciu, pasek postępu i podświetlanie aktywnej sekcji w nawigacji.
- **Responsywność i obsługa dotyku**: linki sekcji pozostają widoczne na tabletach (701–980 px), a na telefonach (≤ 700 px) zastępuje je przycisk **Menu** otwierający pełnoekranową nawigację (zamykanie klawiszem `Esc`, kliknięciem linku lub zmianą szerokości okna; blokada przewijania tła i `inert` na treści pod menu). W telefonach w orientacji poziomej hero układa się w dwie kolumny i mieści się na jednym ekranie. Wszystkie przyciski i linki mają cele dotykowe co najmniej 44 × 44 px, a marginesy bezpieczeństwa (`env(safe-area-inset-*)`, `viewport-fit=cover`) chronią układ przy nacięciach ekranu.
- Delikatne odsłanianie treści przy przewijaniu (IntersectionObserver).
- Puls: przyciski `Włącz / Zatrzymaj`, wizualizacja uderzeń, automatyczne zatrzymanie przy przełączeniu karty, ukryciu strony lub zniknięciu karty z ekranu.
- **Druk** (`Ctrl/Cmd + P` lub przycisk „Drukuj”): ukrywa warstwę ekranową i przygotowuje czystą, jednostronicową kartę programu A4 z oboma utworami i notatkami.
- Pełne wsparcie dla `prefers-reduced-motion` (wyłączone animacje, brak ruchu tła).
- Wersja bez JavaScriptu też jest czytelna — treść nie jest ukrywana.

## Struktura plików

```
.
├── index.html                  # cała treść i struktura strony
├── styles.css                  # style, animacje, RWD, tryb druku
├── script.js                   # nawigacja, odsłanianie, syntezator Web Audio
├── assets/
│   ├── favicon.svg
│   ├── apple-touch-icon.png
│   ├── og-image.png            # grafika do mediów społecznościowych (1200 × 630)
│   └── fonts/                  # pliki .woff2 (Cormorant Garamond, Archivo Black, Manrope, IBM Plex Mono)
└── README.md
```

## Łatwa personalizacja

- **Imię i nazwisko, szkoła, data, nauczyciel** — najprościej dodać w stopce (`site-footer__meta`) oraz w nagłówku wersji do druku (`print-head__meta`) lub w sekcji finałowej. Obecnie strona celowo nie zawiera danych osobowych.
- **Rok** w stopce (`Rok 2026`) wpisany jest na sztywno — zmień go wraz z nowym rokiem.
- **Kolory** — zmienne CSS w `:root` na początku `styles.css` (`--paper`, `--ink`, `--red`, `--red-deep`, `--red-bright`, `--gold`, `--gold-soft`).
- **Tempo i dźwięki pulsu** — obiekt `CONFIG` w `script.js` (`stepDuration`, `pattern`, `flash`).
- **Długość animacji** — `@keyframes` w `styles.css` (np. `drawPath` dla rysunku dwóch fal).
- **Publikacja w sieci** — po wrzuceniu strony na serwer podmień `og:image` (obecnie ścieżka względna `assets/og-image.png`) na pełny adres URL, aby obrazek poprawnie wyświetlał się w mediach społecznościowych.

## Ważne informacje o treści

- Drugi utwór podpisany jest jako **„XVI Etiuda” Fryderyka Chopina** — bez numeru opusu, tonacji i metrum, ponieważ nie zostały one podane ani potwierdzone. Jeśli znasz dokładne dane, uzupełnij je w karcie utworu oraz w stopce.
- Informacje o Sarabandzie ograniczają się do ustalonych faktów: barok, pierwotnie klawesyn, IV Suita klawesynowa d-moll HWV 437, metrum 3/2, powstanie prawdopodobnie ok. 1705 (lata hamburskie), publikacja suity w 1733 roku.
- Dźwięki w sekcji „Puls” są **generowane w przeglądarce** (synteza addytywna) i służą wyłącznie zabawie rytmem — nie są nagraniem ani cytatem utworów.

## Dostępność

- Semantyczna struktura nagłówków, atrybuty `lang="pl"`, `aria-labelledby`, `aria-pressed`, `aria-label`, region `aria-live` dla komunikatów odtwarzacza.
- Widoczny pierścień fokusu o odpowiednim kontraście na każdym tle, link „Przejdź od razu do programu”.
- Menu mobilne: `aria-expanded` / `aria-controls` na przycisku, `aria-current="location"` na aktywnej sekcji, przeniesienie fokusu do pierwszego/aktywnego linku po otwarciu i powrót na przycisk po `Esc`.
- Efekty `:hover` ograniczone do urządzeń ze wskaźnikiem precyzyjnym (`hover: hover`), bez „przyklejania się” stylów po dotknięciu; mikro-etykiety na tabletach i telefonach mają powiększoną czcionkę.
- Respektowanie ograniczenia animacji (`prefers-reduced-motion`).
- Tekst na czerwonym tle jest czarny (krem tylko w dużych napisach dekoracyjnych).

## Technika

- Brak frameworków, brak kroku budowania; czysty HTML5, CSS (custom properties, grid, `clamp()`), JavaScript ES6+.
- Fonty: Cormorant Garamond, Archivo Black, Manrope, IBM Plex Mono — pobrane z Google Fonts, licencja **SIL Open Font License 1.1**.
- Dźwięk: Web Audio API z kompresorem na wyjściu; w razie braku wsparcia przyciski są bezpiecznie wyłączane.
