# Going live: a real worldwide database (Supabase)

Right now the app works with **zero setup** — listings people post are saved on
their own phone. That's perfect for testing.

When you want a **real shared database** (so every user, everywhere, sees every
seller's listings), follow these steps once. It's free and takes ~10 minutes.

---

## 1. Create a free Supabase project

1. Go to **https://supabase.com** and sign up (free).
2. Click **New project**. Give it a name (e.g. `kasi-market`) and a database
   password (save it somewhere). Pick the region closest to most of your users.
3. Wait ~2 minutes for it to finish setting up.

## 2. Create the `listings` table

1. In your project, open **SQL Editor** (left sidebar) → **New query**.
2. Paste the SQL below and click **Run**.

```sql
-- The table that stores every listing.
create table if not exists listings (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  title       text not null,
  price       numeric not null,
  currency    text not null,
  category    text not null,
  business    text not null,
  location    text not null,
  country     text not null,
  description text not null default '',
  image       text not null,
  phone       text not null,
  rating      numeric default 0,
  featured    boolean default false
);

-- Let the app read and add listings.
alter table listings enable row level security;

create policy "Anyone can read listings"
  on listings for select using (true);

create policy "Anyone can add a listing"
  on listings for insert with check (true);
```

> Note: these rules let anyone read and post. That's fine to get going. Later,
> when you add seller accounts (login), we tighten this so people can only edit
> their own listings.

### Also create the `subscribers` table (your mailing list)

This is the central list of everyone's email — from sign-ups (with the "keep me
updated" tick) and from the "Stay in the loop" box in Settings. Paste this into
the same **SQL Editor** and click **Run**:

```sql
-- Your mailing list: one row per email address.
create table if not exists subscribers (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  email            text not null unique,
  name             text,
  role             text,
  marketing_opt_in boolean not null default false,
  source           text
);

-- Let the app ADD people to the list, but NOT read the whole list back
-- (so nobody can steal your email list from the app). You still see and
-- export everything from the Supabase dashboard, which bypasses these rules.
alter table subscribers enable row level security;

create policy "Anyone can join the mailing list"
  on subscribers for insert with check (true);
```

> `email` is **unique**, and the app "upserts" — if the same email joins again
> it just updates their row instead of creating a duplicate.
>
> **To see or download your list:** open **Table Editor → subscribers**. The
> `marketing_opt_in` column tells you who agreed to receive marketing (only
> email those people). Use **Export → CSV** to download it for a tool like
> Mailchimp or Brevo.

## 3. Copy your two keys

1. Open **Project Settings** (gear icon) → **API**.
2. Copy the **Project URL** (looks like `https://abcdefgh.supabase.co`).
3. Copy the **anon public** key (a long string). This key is safe to ship in an
   app — it only allows what the rules above permit.

## 4. Paste them into the app

Open `src/config/backend.ts` and fill in the two values:

```ts
export const SUPABASE_URL = 'https://abcdefgh.supabase.co';
export const SUPABASE_ANON_KEY = 'paste-the-long-anon-key-here';
```

Save the file. That's it — the app now reads and writes to your cloud database
automatically. No other code changes needed.

## 5. Test

Restart the app (`npx expo start`), post a listing from the **Sell** screen,
then check **Table Editor → listings** in Supabase — your new row will be there,
and it'll show for anyone using the app. 🎉

---

### What's next after this
- **Photos:** let sellers upload a photo (Supabase Storage) instead of the
  auto-generated demo image.
- **Accounts:** seller sign-up/login (Supabase Auth) so people manage their own
  listings.
- **Real payments:** connect Stripe so the service fee in `src/constants/fees.ts`
  becomes real money in your account.
