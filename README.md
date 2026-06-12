# Freelance ATS

Lekki, statyczny ATS dla rekrutera freelancera. Aplikacja pomaga prowadzić kandydatów przez pipeline, filtrować rekordy, zapisywać dane lokalnie w przeglądarce i eksportować listę kandydatów do CSV.

## Funkcje

- dodawanie kandydatów z rolą, klientem, statusem, priorytetem, następnym krokiem i notatką,
- pipeline statusów: Nowy, Screening, Rozmowa, Oferta, Zamknięty,
- wyszukiwarka i filtr statusu,
- metryki aktywnych kandydatów, klientów, rozmów i ofert,
- zapis w `localStorage`,
- eksport CSV dla klienta lub własnego raportu.

## Uruchomienie

Aplikacja nie wymaga procesu build ani instalacji zależności. Wystarczy otworzyć `index.html` w przeglądarce albo uruchomić lokalny serwer statyczny:

```bash
python3 -m http.server 4173
```

Następnie wejdź na `http://localhost:4173`.
