# Alaka backend guide

How to build the Laravel API that the Alaka app needs. Two files belong together:

- **[openapi.yaml](openapi.yaml)** is the exact contract: every address, request, response and error.
- **This guide** explains what the data means, how to process it, and in which order to build it.

If they ever disagree, the contract decides. Change both in the same pull request.

**Contents:** [Overview](#1-overview) · [Shared rules](#2-shared-rules) · [Data](#3-data) ·
[Sign-in](#4-sign-in) · [Profile](#5-profile) · [Categories](#6-categories) ·
[Transactions](#7-transactions) · [Settings](#8-settings) · [Security](#9-security) ·
[Laravel pitfalls](#10-laravel-pitfalls) · [Tests](#11-tests-to-write) ·
[Build order](#12-build-order) · [Connecting the app](#13-connecting-the-app) ·
[Open decisions](#14-open-decisions)

## 1. Overview

Alaka is a personal finance app. A person records income and expenses, groups them in categories,
and sees totals, charts and reports.

**It is built for one home**, and runs on a computer there, not on the internet. Everyone on the home
Wi-Fi can create their own account. Accounts share nothing: every record belongs to one user, and
every rule below keeps users apart. Whoever runs the computer can still open the database.

**What the backend does:** sign-in, storing data, checking rules, and keeping users apart.

**What the app does itself:** all totals, averages, comparisons, charts, reports, CSV files and
currency conversion. It loads every category and transaction of the user once, after sign-in, and
calculates from those. So there are no report or dashboard endpoints to build.

| Choice | Use |
| --- | --- |
| Framework | Laravel 13, in its own repository, `alaka-backend` |
| Runs in | Docker, with Laravel Sail for developing |
| Sign-in | Laravel Sanctum, session cookies |
| Database | MySQL 8.4 |
| Input checks | Form Requests |
| Output | API Resources |
| Ownership | Policies, and queries that start from the user |
| Tests | Pest or PHPUnit feature tests |

## 2. Shared rules

### Money

- Whole **US cents**, as an integer: `1250` is $12.50. Never use a float or decimal.
- Always positive. `kind` decides whether an amount is added or subtracted.
- Riel is display only. The app converts at a fixed rate of 4,100 riel to the dollar. The backend
  never converts.

### Dates

- `YYYY-MM-DD`, in a `DATE` column. This is the day on the user's own calendar, not a moment in
  time. Never convert it between time zones.
- Not in the future. The server does not know the user's time zone, so accept a date that is
  today *anywhere*: compare it with `now('Pacific/Kiritimati')->toDateString()`, the earliest time
  zone. The app already stops the user at their own today.

### Text

- Plain text. Save what was typed and never turn it into HTML. The app escapes it when showing it.
- Trim names, emails, descriptions, remarks and phone numbers. Never trim passwords.
- New passwords have at least 8 characters and at most 72 *bytes*, because bcrypt ignores the rest.
  Check the bytes with `strlen()`: one Khmer letter takes three.
- Support full Unicode. Names and remarks can be in Khmer.

### Responses

- Success: `{ "data": ... }`, or `204` without a body.
- Names are camelCase in JSON and snake_case in the database. API Resources translate them.
- Never return `user_id`, timestamps, password hashes or tokens.

### Errors

| Status | When | What the app does |
| --- | --- | --- |
| 401 | No session | Goes to sign-in |
| 404 | The record is missing or belongs to someone else | Shows `message` |
| 419 | The CSRF token is missing or old | Gets a new cookie and tries once more |
| 422 | Invalid input or a broken rule | Shows the first message in `errors` |
| 429 | Too many attempts | Shows `message` |
| 500 | A bug or outage | Shows its own general message |

Messages for 404, 422 and 429 are shown to the user, so write them in plain language. Use the
exact sentences in the contract. Never send SQL, class names or stack traces.

Business rules, such as "Keep at least one category.", also use 422 with the same shape:

```php
throw ValidationException::withMessages(['category' => 'Keep at least one category.']);
```

## 3. Data

```mermaid
erDiagram
    users ||--o{ categories : has
    users ||--o{ transactions : has
    users ||--|| settings : has
    categories ||--o{ transactions : groups
```

### users

| Column | Type | JSON | Notes |
| --- | --- | --- | --- |
| id | ULID, primary | `id` | Use the `HasUlids` trait |
| name | string(80) | `name` | |
| email | string(254), unique | `email` | Saved in lowercase |
| phone | string(30), nullable | `phone` | `null` when not set |
| photo_path | string, nullable | `avatarUrl` | Save the path, return the full URL or `null` |
| password | string | never returned | Hashed |
| remember_token, created_at, updated_at | Laravel defaults | never returned | |

Because user ids are ULIDs, `sessions.user_id` must use `foreignUlid` too.

### categories

| Column | Type | JSON | Notes |
| --- | --- | --- | --- |
| id | ULID, primary | `id` | |
| user_id | foreign ULID | never returned | |
| kind | string(7) | `kind` | `income` or `expense`. Cannot change |
| name | string(24) | `name` | As typed |
| name_key | string(72) | never returned | `mb_strtolower(name)`, only for the unique index. Longer than `name`, because lowercase can add characters |
| description | string(80), default `''` | `description` | Never `null` in JSON |
| icon | string(20) | `icon` | One of the 22 names in the contract |
| hue | unsigned smallint | `hue` | 0 to 359. The app makes the readable colors from it |
| created_at, updated_at | timestamps | never returned | |

Unique index: `(user_id, kind, name_key)`. "Gift" can be both an income and an expense category.
On MySQL, give `name_key` the `utf8mb4_bin` collation. Otherwise names that differ only by an
accent count as the same.

### transactions

| Column | Type | JSON | Notes |
| --- | --- | --- | --- |
| id | ULID, primary | `id` | |
| user_id | foreign ULID | never returned | |
| category_id | foreign ULID, restrict on delete | `categoryId` | |
| kind | string(7) | `kind` | Always equal to the category's kind |
| date | date | `date` | |
| amount_cents | unsigned bigint | `amountCents` | 1 to 99,999,999,999 |
| remark | string(200), default `''` | `remark` | Never `null` in JSON |
| created_at, updated_at | timestamps | never returned | |

Indexes: `(user_id, date)` and `(category_id)`.

### settings

One row per user. `user_id` is the primary key.

| Column | JSON | Values | Default |
| --- | --- | --- | --- |
| currency | `currency` | `USD`, `KHR` | `USD` |
| date_format | `dateFormat` | `medium`, `slash`, `iso` | `medium` |
| week_start | `weekStart` | `monday`, `sunday` | `monday` |
| theme | `theme` | `light`, `dark`, `system` | `light` |
| compact_tables | `compactTables` | boolean | `false` |
| daily_reminder | `dailyReminder` | boolean | `false` |
| weekly_summary | `weeklySummary` | boolean | `true` |
| security_alerts | `securityAlerts` | boolean | `true` |
| starting_balance_cents | `startingBalanceCents` | whole US cents, may be negative | `0` |

### Default categories

Every new account starts with these, in this order, with an empty description:

| Kind | Name | Icon | Hue |
| --- | --- | --- | --- |
| expense | Food | food | 30 |
| expense | Transport | transport | 265 |
| expense | Housing | housing | 215 |
| expense | Utilities | utilities | 175 |
| expense | Health | health | 340 |
| expense | Shopping | shopping | 315 |
| income | Salary | salary | 150 |
| income | Freelance | freelance | 210 |
| income | Investment | investment | 45 |
| income | Gift | gift | 300 |

## 4. Sign-in

**Sign up** – `POST /api/auth/register`

1. Check the name, email and password. The app compares the repeated password itself and does not
   send it.
2. If the email has an account, answer 422 with "An account with this email already exists.". Also
   when two requests arrive at the same moment, which only the unique index can stop.
3. In one database transaction, create the user, the default categories and the settings row.
4. Sign the user in, create a new session id, and return the user with 201.

**Sign in** – `POST /api/auth/login`

1. Limit attempts per email and IP address together.
2. Look for the lowercase email and check the password. For any failure, answer 422 with
   "Incorrect email or password.".
3. Create a new session id with `$request->session()->regenerate()`, which prevents session
   fixation. Return the user.
4. With `remember: true` the user stays signed in after closing the browser.

**Sign out** – `POST /api/auth/logout`: sign out, invalidate the session and create a new CSRF token.

**Forgotten password:** there is no email or screen for this. A command on the computer sets a new
password and ends every session:

```bash
php artisan alaka:reset-password
```

With several accounts, it asks which one. It asks for the password without showing it, and follows the same rules as changing it in the app.

## 5. Profile

**Update** – `PUT /api/user`: the email must be unique, not counting the user's own. A new
email needs the current password, because it is what someone signs in with. An empty phone
becomes `null`. This pattern accepts the same phone numbers as the app, together with a check for
6 to 15 digits:

```text
/^\+?[\d\s().-]+$/
```

**Photo** – `POST /api/user/photo`

1. Accept JPEG, PNG and WebP up to 2 MB, judged by the content and not by the file name.
2. Decode the image, crop it to a 256 by 256 square and save it as a new JPEG. This removes hidden
   data such as the GPS location.
3. Save it under a new random name, update the user, then delete the old file. The new name means
   browsers never show an old photo from their cache.

**Password** – `PUT /api/user/password`: check the current password, save the new one, and end the
user's other sessions. Also replace `remember_token`, or "stay signed in" keeps working on other
devices. The reset command does the same. Limit attempts, because this also lets someone guess a password.

**Delete account** – `DELETE /api/user`

1. Check the current password, so an unattended phone or computer cannot delete everything.
2. In one database transaction, delete the transactions, then the categories, the settings and the
   user. This order matters, because a category with records cannot be deleted.
3. Delete the photo and all sessions. The email can then be used for a new account.
4. This is permanent. Do not use soft deletes, because the app promises that everything is removed.

## 6. Categories

**List:** both kinds, oldest first, so the defaults keep their order. Sort by `created_at`, then `id`.

**Add and edit:**

- The name is unique within the same user and kind, ignoring upper and lower case. Otherwise:
  "A category with this name already exists."
- Keep the unique index as well as the check. Two requests at the same moment can both pass the
  check, and the index catches the second. Turn that database error into the same 422.
- `kind` cannot change. Its records would end up in a category of the wrong kind.

**Delete** – `DELETE /api/categories/{id}?moveRecordsToId=...`

Do this in one database transaction, in this order:

1. Lock the user's categories of this kind with `lockForUpdate()`, so two deletes cannot both
   remove the last one.
2. Not found → 404, "This category no longer exists."
3. The last one of its kind → 422, "Keep at least one category."
4. It has records, and the target is missing, is the same category, has another kind or belongs to
   someone else → 422, "Choose a category to move the records to."
5. Move the records to the target, then delete the category.

## 7. Transactions

**List:** sort by `date`, `created_at` and `id`, all descending. Return only the contract's fields,
which keeps the list small.

**Add and edit:**

- The category must belong to the user *and* have the same kind. Check both in one query:

  ```php
  Rule::exists('categories', 'id')
      ->where('user_id', $this->user()->id)
      ->where('kind', $this->input('kind'))
  ```

- `kind` cannot change when editing.
- Adding the same transaction twice is allowed. Two coffees on one day are two records.

**How the app uses the numbers**, in case an email or report needs the same figures later:

| Figure | Meaning |
| --- | --- |
| Balance | All income minus all expenses |
| Savings rate | (income − expenses) ÷ income. A dash when income is zero |
| Change | (now − before) ÷ the absolute value of before. Nothing when before is zero |
| This month, compared | The 1st until today, with the whole previous month |

**When the list gets long:** loading everything is simple and works well for thousands of records.
At about 10,000 records per user, or when loading feels slow, add `from` and `to` filters and
total endpoints. That also changes the app, so plan it as its own step.

## 8. Settings

- `PATCH /api/settings` changes only the fields that were sent, and returns all of them.
- Changing `currency` changes no transaction.
- `startingBalanceCents` is the money someone had before their first record. The app adds it to the
  total balance only, because it is not income. People type what they have now, and the app works
  out the starting balance.
- The three notification settings are only saved for now. Sending needs decisions first, see
  [Open decisions](#14-open-decisions).

## 9. Security

- **Keep users apart.** Always start from the user: `$request->user()->transactions()->findOrFail($id)`.
  Never `Transaction::findOrFail($id)`. Someone else's id gives 404, so its existence stays hidden.
- **Ignore extra fields.** Save only validated input, never `$request->all()`. A `user_id` in the
  request must have no effect.
- **Limit attempts:**

  | Request | Limit |
  | --- | --- |
  | Sign in | 5 per minute, per email and IP address |
  | Sign up | 5 per minute, per IP address |
  | Everything that checks the current password, together | 5 per minute, per user |
  | Everything else | 120 per minute, per user |

- **Cookies** are `HttpOnly` and `SameSite=Lax`. They cannot be `Secure` on home Wi-Fi, which uses
  plain HTTP. Turn `Secure` on as soon as there is HTTPS.
- **CORS** allows only the app's own address, with credentials. Never `*`. In everyday use the app
  and the API share one address, so CORS is needed only for developing.
- **Logs** never contain passwords, tokens or financial details.
- **MySQL** accepts connections from this computer only, never from the Wi-Fi.
- **Everyday use** runs with `APP_DEBUG=false`, its own database, and daily backups.

### Two setups

| | Developing | Everyday use |
| --- | --- | --- |
| Opens on | This computer only | This computer and phones on home Wi-Fi |
| App | `http://localhost:5173` | One address for the app and the API |
| API | `http://localhost:8000` | The same address, under `/api` |
| Data | Demo records, in their own database | Real records, backed up every day |

For developing, open the app on `localhost`, never on `127.0.0.1`, because the API only accepts
sign-ins from that address. The app's development server passes `/api` and `/sanctum` on to the
API, so the browser sees one address here too.

```dotenv
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost:5173
SESSION_DRIVER=database
```

Everyday use is in the `home` folder of `alaka-backend`. One container serves the built app and the
API on `http://localhost:25252`, next to its own MySQL:

- `SESSION_COOKIE` has another name than in developing. Browsers share cookies between ports, so
  signing in to one setup would otherwise sign you out of the other.
- `STORAGE_URL=/storage` gives photos an address without a host, so they also open on phones.
- The records are in external Docker volumes, which `docker compose down -v` does not delete.

Turn on `$middleware->statefulApi()` in `bootstrap/app.php`. In `config/cors.php`, set
`supports_credentials` to `true` and include `sanctum/csrf-cookie` in `paths`.

## 10. Laravel pitfalls

These defaults quietly break this contract:

1. **Empty text becomes `null`.** The `ConvertEmptyStringsToNull` middleware turns `remark: ""` into
   `null`. Validate `remark` and `description` as `present|nullable|string`, and save `?? ''`.
2. **Passwords get trimmed.** `TrimStrings` skips `password` and `current_password`, but not our
   names `currentPassword` and `newPassword`. Add them:

   ```php
   $middleware->trimStrings(except: ['currentPassword', 'newPassword']);
   ```

   For the same reason, also add them to `dontFlash` in the exception settings.
3. **Dates get a time.** A plain `date` cast returns `2026-12-30T00:00:00.000000Z`. Use
   `'date' => 'date:Y-m-d'`, and `$this->date->format('Y-m-d')` in the Resource.
4. **404 messages show class names.** "No query results for model [App\Models\...]" must become
   the sentence in the contract.
5. **Missing `Accept` header.** Without `application/json`, Laravel redirects to a `login` page
   instead of answering 401, and fails because there is none. Use `redirectGuestsTo(fn () => null)`.
6. **Uploads with PUT.** PHP does not read multipart files from PUT, so the photo uses POST.
7. **Numbers as text.** Cast `amount_cents` and `hue` to `integer`, and the settings to `boolean`.
   `"1250"` in quotes breaks the app's calculations.
8. **Validation messages with a count.** Laravel's `message` can say "… (and 1 more error)". That
   is fine, because the app reads `errors`.

## 11. Tests to write

Besides a normal success test for every endpoint:

**Privacy**
- [ ] User B gets 404 when editing or deleting user A's category or transaction
- [ ] User B cannot use user A's category in a transaction, or as the target when deleting
- [ ] Lists contain only the user's own records
- [ ] Every endpoint except sign-up and sign-in answers 401 without a session
- [ ] A `user_id` in the request is ignored

**Categories**
- [ ] "food" is refused when "Food" exists, but allowed for the other kind and for another user
- [ ] Saving a category without changing its name works
- [ ] The last category of a kind cannot be deleted
- [ ] Deleting moves every record, and changes nothing when it fails
- [ ] `kind` cannot change

**Transactions**
- [ ] Refused: 0, -1, `12.5`, `"abc"` and 100,000,000,000 cents
- [ ] Refused: 30 February, a date next week, and a category of the other kind
- [ ] An empty remark comes back as `""`, not `null`
- [ ] The date comes back as exactly `YYYY-MM-DD`
- [ ] A Khmer remark comes back unchanged

**Account**
- [ ] Sign-up creates 10 categories and the default settings
- [ ] A second person gets their own account and categories
- [ ] Signing up with an email that has an account gives 422, and creates nothing
- [ ] `DARA@Example.com` and `dara@example.com` are the same account
- [ ] A wrong password and an unknown email give the same answer
- [ ] The sixth quick sign-in attempt gives 429
- [ ] A password with a space at the end works, everywhere a password is used
- [ ] Changing the password signs out other devices, but not this one
- [ ] A text file named `photo.jpg` is refused
- [ ] A new email and deleting the account need the current password. Other edits do not
- [ ] The reset command changes the password and ends every session
- [ ] Deleting the account removes every row and the photo, and nothing of other users

## 12. Build order

Each step can be reviewed and tested on its own.

| Step | Build | Done when |
| --- | --- | --- |
| 1 | Laravel in Docker, MySQL, Sanctum, CORS, JSON errors, tests | The app's address can get a CSRF cookie |
| 2 | Tables, models, default categories, a demo account | `migrate:fresh --seed` works |
| 3 | Sign-up, sign in, sign out, current user, reset command | The account tests pass |
| 4 | Categories | The category and privacy tests pass |
| 5 | Transactions | The transaction and privacy tests pass |
| 6 | Profile, photo, password, delete account | The remaining account tests pass |
| 7 | Settings | Settings are the same on the phone and the computer |
| 8 | Connect the app | The app's e2e tests pass with the real API |
| 9 | Everyday setup on home Wi-Fi: own database, automatic start, daily backup, update command | The phone opens it, and a backup can be restored |
| 10 | Optional: private access away from home, such as Tailscale, with HTTPS | The phone opens it without Wi-Fi |

For step 2, `src/services/mock/seed.ts` has the demo records. With those, the dashboard must show a
balance of $7,166.65 (income $11,845.00, expenses $4,678.35). That is a quick check that money is
handled correctly.

## 13. Connecting the app

The services call the API:

| App method | Request |
| --- | --- |
| `getCurrentUser` | `GET /api/user`. 401 becomes `null` |
| `signIn` | `POST /api/auth/login` |
| `signUp` | `POST /api/auth/register` |
| `signOut` | `POST /api/auth/logout` |
| `updateProfile` | `PUT /api/user` |
| `updatePhoto` | `POST /api/user/photo`, or `DELETE` for `null` |
| `changePassword` | `PUT /api/user/password` |
| `deleteAccount` | `DELETE /api/user` |
| `listCategories` | `GET /api/categories` |
| `createCategory` | `POST /api/categories` |
| `updateCategory` | `PUT /api/categories/{id}` |
| `deleteCategory` | `DELETE /api/categories/{id}?moveRecordsToId=` |
| `listTransactions` | `GET /api/transactions` |
| `createTransaction` | `POST /api/transactions` |
| `updateTransaction` | `PUT /api/transactions/{id}` |
| `deleteTransaction` | `DELETE /api/transactions/{id}` |
| `getSettings` | `GET /api/settings` |
| `updateSettings` | `PATCH /api/settings` |

How the app uses it:

- A small request helper that sends cookies and the CSRF header, unwraps `data`, retries once after
  419, and turns 404, 422 and 429 into a `ServiceError`, whose message the app already shows.
- A 401 after sign-in clears the data and opens the sign-in page.
- `phone` and `avatarUrl` arrive as `null`, where the app's `User` type expects them to be missing.
- The photo is made smaller in the browser, then sent as a file.
- Settings include the theme. The device keeps a copy, so the page never flashes in the wrong theme.
- A changed setting shows at once. If saving fails, the old value comes back with a message.
- Ask for the current password when deleting the account or changing the email.
- Limit new passwords to 72 bytes, as the contract does.
- "Forgot password" explains the reset command.

## 14. Open decisions

None of these block a step.

| Question | Suggestion |
| --- | --- |
| What should the reminder and summary settings do? | Sending needs an email service and a time zone. Until then, hide them or say they do nothing yet |
| Which languages? | English only for now. Khmer would also need translated server messages |

**Before Alaka is ever reachable from the internet**, add email confirmation, password reset by email, saved
acceptance of the Terms, real Terms and Privacy pages, HTTPS, and a limit on who
can sign up. At home, anyone who can reach the address can create an account.
