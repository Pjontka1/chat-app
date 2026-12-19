# Kontekst projektu dla asystenta (przekazanie między czatami)

> Ten plik zbiera plan pracy, stan wykonania i najważniejsze ustalenia.
> Oznacz go w nowym czacie, żeby asystent mógł kontynuować bez utraty kontekstu.
> Ostatnia aktualizacja: 19.12.2026, koniec Dnia 2, Dzień 3 omówiony teoretycznie (jeszcze nie zaczęty w kodzie).

---

## 1. Zasady współpracy (najważniejsze)

1. **Kod piszę sam** (VS Code, Windows, PowerShell). Asystent jest **mentorem**.
2. Asystent daje: teorię, architekturę, schematy przepływu danych, roadmapę kroków, ostrzeżenia o pułapkach, pytania kontrolne i **code review** wklejonego kodu.
3. Asystent **nie daje gotowego kodu** ani snippetów rozwiązania i **nie edytuje plików w repo**. Wyjątek: dokumentacja, o którą wprost poproszę (README, `.env.example`, ten plik).
4. Rozmowa po **polsku**.
5. Git: GitHub Flow. Każdy dzień lub funkcja to osobna gałąź (`feature/...`, `fix/...`, `docs/...`, `chore/...`), małe commity w konwencji `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, merge przez Pull Request do `main`. Push na koniec pracy nad gałęzią.
6. Repo: https://github.com/Pjontka1/chat-app (lokalnie `C:\Users\miksz\chat-app`).

## 2. Środowisko

- Node.js 24.15.0, ESM (`"type": "module"`)
- PostgreSQL lokalnie, zarządzany przez pgAdmin 4
- Testy ręczne w Postmanie, podgląd bazy przez `npx prisma studio` lub pgAdmin
- Prisma **przypięta na 7.10.1** (`prisma` jako devDependency, `@prisma/client`). Nie instalować 8.x RC.

## 3. Stack

Backend: Node.js, Express 5, Prisma 7 + `@prisma/adapter-pg`, PostgreSQL, Zod 4, bcrypt, jsonwebtoken, cookie-parser, cors, dotenv, nodemon.
Planowane: Socket.IO, React (Vite), Helmet, rate limiting, Vitest, deploy.

## 4. Plan projektu (14 dni) i stan

| Dzień | Zakres | Stan |
|---|---|---|
| 1 | Setup repo, Express, PostgreSQL, schemat Prisma, migracja init, singleton Prisma Client, `/health` (503 gdy baza leży), README | **Zrobione** (PR #1/#2) |
| 2 | Auth: Zod, bcrypt, JWT w ciasteczku httpOnly, `register/login/logout/me`, 409 przy duplikacie | **Zrobione** (PR #3), audyt przeszedł |
| 3 | REST API pokoi, sprawdzanie członkostwa (403), wspólny handler błędów | **Następny**, teoria omówiona (sekcja 7) |
| 4+ | Frontend: auth i pokoje (React + Vite), Socket.IO serwer i klient, bezpieczeństwo (Helmet, rate limiting), paginacja kursorowa historii, typing indicator / online users / nieprzeczytane, reconnect i optimistic UI, testy / lint / seed, deploy | Do zrobienia (kolejność wg Roadmapy w README) |

Szczegółowe rozpisanie dni 4–14 jest w oryginalnym planie projektu. Jeśli asystent go nie ma, wkleję go ponownie.

## 5. Stan kodu (`main` po Dniu 2)

```
server/
  .env.example
  package.json
  prisma.config.ts
  prisma/schema.prisma, migrations/20261204191459_init/
  src/
    index.js                 # import "dotenv/config" MUSI być pierwszą linią
    generated/prisma/        # wygenerowany klient (client.ts), w .gitignore
    lib/prisma.js            # singleton PrismaClient z PrismaPg
    lib/jwt.js               # signToken, verifyToken, cookieOptions, noMaxAgeCookieOptions, cookie = "token"
    lib/validation.js        # formatZodError -> { message, errors }
    lib/prismaErrors.js      # getDuplicatedField(err) -> "email" | "username" | null
    schemas/auth.js          # registerSchema, loginSchema
    middleware/requireAuth.js# czyta ciasteczko, weryfikuje JWT, req.user = { id: Number }
    routes/auth.js           # POST /register, POST /login, POST /logout, GET /me
```

### Schemat bazy (skrót)
- `User`: id Int autoincrement, username unique, email unique, passwordHash, createdAt
- `Room`: id, name (nieunikalna), isPrivate (domyślnie false), createdAt
- `RoomMember`: roomId, userId, role (`MEMBER` | `OWNER`, domyślnie MEMBER), joinedAt; **PK `@@id([userId, roomId])`**, `@@index([roomId])`; `onDelete: Cascade` do User i Room
- `Message`: id, roomId (Cascade), userId **opcjonalny** (`onDelete: SetNull`, historia zostaje po usunięciu usera), content, createdAt; `@@index([roomId, createdAt])`

### Ustalenia i konwencje z Dni 1–2
- Format błędów: `{ message: string, errors: { pole: string[] } }` (400 z Zod przez `formatZodError`, 409 przy duplikacie z `errors.username` lub `errors.email`).
- Logowanie: jedno pole `usernameOrEmail`. Jeśli zawiera `@`, jest traktowane jako email (lowercase). Każda porażka zwraca `401 "Invalid credentials!"` (ochrona przed enumeracją kont).
- JWT: payload `{ sub: String(userId) }`. `JWT_EXPIRES_IN` to **liczba dni** (np. `7`), przeliczana na sekundy dla JWT i milisekundy dla `maxAge`. Konfiguracja sprawdzana przy starcie (fail-fast).
- Ciasteczko: `httpOnly`, `sameSite: "lax"`, `secure` tylko w produkcji. Logout czyści je z tymi samymi opcjami bez `maxAge` i zwraca 204.
- `passwordHash` nigdy nie trafia do odpowiedzi (zawsze `select`).
- `BCRYPT_ROUNDS` z `.env`, domyślnie 12.
- Express 5 sam przekazuje błędy z async handlerów dalej. Wspólnego handlera błędów **jeszcze nie ma**, więc nieobsłużone błędy zwracają HTML.

## 6. Do poprawienia przed pushem Dnia 3 (z audytu Dnia 2)

- [ ] `server/.env.example`: `JWT_EXPIRES_IN=7d` zmienić na `JWT_EXPIRES_IN=7`. Z `7d` serwer nie startuje (`Number("7d")` daje `NaN`).
- [ ] README: literówka `erver/` w strukturze projektu, instrukcja generowania `JWT_SECRET` (np. przez `crypto.randomBytes` w Node), aktualizacja statusu i tabeli stacku (Zod, JWT, bcrypt są już użyte, a nie „planned”).
- Zrobić jako osobne commity (`fix:` / `docs:`) na początku gałęzi Dnia 3.

## 7. Dzień 3: plan (omówiony, do realizacji)

Gałąź: `feature/rooms-api`.

**Endpointy** (wszystkie za `requireAuth`, montowanym raz dla całego routera):
- `POST /rooms`: tworzy pokój i członkostwo OWNER w **jednej transakcji** (zagnieżdżony zapis Prismy przez `roomMembers`). Zwraca 201.
- `GET /rooms`: „moje pokoje” (filtr relacji: istnieje członkostwo usera) + „publiczne do dołączenia” (`isPrivate: false` i brak członkostwa usera). Prywatne pokoje innych nie mogą być widoczne. Rozważyć zwracanie roli usera.
- `POST /rooms/:id/join`: tylko pokoje publiczne. Nie istnieje → 404, prywatny → 403, już członek → do decyzji (409 albo idempotentne 200). Wyścig zabezpiecza PK `RoomMember` (obsłużyć P2002).
- `GET /rooms/:id/messages`: 404 gdy pokój nie istnieje, **403 gdy user nie jest członkiem**. Ostatnie 50 wiadomości: sortowanie od najnowszych, `take: 50`, potem odwrócenie kolejności. Autor przez `select` (tylko id i username, bez hasha). Autor może być `null` (SetNull).

**Walidacja** (`src/schemas/rooms.js`): nazwa pokoju (trim, min/max), `isPrivate` opcjonalny boolean z domyślną wartością, parametr `:id` przez coerce Zod na dodatnią liczbę całkowitą (zły parametr → 400).

**Sprawdzanie członkostwa**: osobna funkcja niezależna od Expressa (np. `src/services/rooms.js`), `findUnique` po kluczu złożonym `userId_roomId`. Będzie użyta ponownie w Socket.IO (Dzień 6).

**Wspólny handler błędów**:
- Własna klasa błędu HTTP (`src/lib/errors.js`) dziedzicząca po `Error`, z polem statusu (opcjonalnie `errors`).
- `middleware/notFound.js`: 404 `{ message: "Route not found" }` dla nieznanych ścieżek.
- `middleware/errorHandler.js`: **4 parametry**. Twój błąd HTTP → jego status, błędny JSON z `express.json` → 400, wszystko inne → log w konsoli + 500 `{ message: "Internal server error" }` bez szczegółów.
- Kolejność w `index.js`: middleware ogólne → route'y → notFound → errorHandler (ostatni).

**Proponowana kolejność kroków**: poprawki z sekcji 6 → handler błędów + 404 + klasa błędu → schematy Zod → router `/rooms` → POST /rooms → GET /rooms → funkcja członkostwa → join → messages → testy z dwoma kontami → README.

**Gotowe, gdy**: przez REST utworzę pokój, dołączę drugim kontem, dostanę 403 przy odczycie cudzego pokoju, a wszystkie błędy (także 404 i 500) wracają w jednym formacie JSON.

**Testy** (Postman, przełączanie kont przez ponowne logowanie): brak logowania → 401; tworzenie publicznego i prywatnego pokoju → 201; zła nazwa → 400; listy dla A i B (prywatny pokój niewidoczny dla B); wiadomości przed dołączeniem → 403; join → OK; ponowny join → wg decyzji; join do prywatnego → 403; wiadomości po dołączeniu → 200 (max 50, chronologicznie, bez hasha); `/rooms/999/messages` → 404; `/rooms/abc/join` → 400; nieznana ścieżka → 404 JSON; urwany JSON → 400 JSON; wyłączona baza → 500 JSON. Wiadomości testowe dodać ręcznie przez Prisma Studio.

**Pytania kontrolne Dnia 3**: transakcja i atomowość; 401 vs 403 vs 404; dlaczego 403 może zdradzać istnienie zasobu; idempotentność; jak Express rozpoznaje handler błędów; dlaczego członkostwo w osobnej funkcji; dlaczego historia jest sortowana malejąco i odwracana; które indeksy z Dnia 1 obsługują zapytania Dnia 3.

## 8. Problemy już rozwiązane (żeby nie wracać)

- Prisma RC 8 zainstalowała się obok klienta 7: przypięcie obu na 7.10.1 (`-E`).
- Dwa pliki `.env` (w `src/` i `server/`): jeden, w `server/`.
- `${VAR}` w `DATABASE_URL` nie jest rozwijane: pełny connection string bez zmiennych.
- Komendy git uruchamiane w `server/` pomijały pliki w root: git operuje na całym repo z `chat-app/`.
- Import klienta z `../generated/prisma/client.ts` (ścieżka względna od `src/lib`).
- Regex hasła z lookaheadem i `^...+$` nic nie przepuszczał: cztery osobne `.regex()` bez kotwic.
- `SASL: client password must be a string`: `import "dotenv/config"` musi być pierwszym importem w `index.js` (importy są hoistowane).
- Kolumna z duplikatem przy P2002 w Prisma 7: `err.meta.driverAdapterError.cause.constraint.index` (np. `User_username_key`).

## 9. Jak zacząć nowy czat

Wklej: „Kontynuujemy projekt chat-app wg pliku `docs/PROJECT_CONTEXT.md`. Pamiętaj o zasadach z sekcji 1 (bez gotowego kodu). Jestem na etapie: …”.
Po każdym ukończonym dniu poproś asystenta o aktualizację tego pliku.
