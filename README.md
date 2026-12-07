# PennyPilot

An Android expense tracker for students. Built for the SAIT mobile app course by **The Cent-sibles**:
Philips Dior (team leader), Hajira Farooq, Sanjana Dhaka.

Built with Expo Router, React Hook Form + Zod, AsyncStorage (theme), Supabase (Auth, Postgres with RLS, Storage) and the device camera (receipt photos).

## 1. Set up Supabase (once)

1. Go to https://supabase.com, create a free project.
2. Open **SQL Editor**, paste the whole of `supabase/schema.sql`, click **Run**. This creates the `transactions` and `budgets` tables, the private `receipts` bucket, and all Row Level Security policies.
3. Open **Authentication > Providers > Email**. For easy testing, turn **Confirm email** off. (If you leave it on, Sign Up shows "check your email" and you must click the link before signing in.)
4. Open **Project Settings > API Keys**. Copy the **Project URL** and the **publishable** key. Never use the secret / service_role key in the app.

## 2. Run the app

```bash
npm install
cp .env.example .env      # then paste the URL and publishable key into .env
npx expo start
```

Scan the QR code with **Expo Go** on an Android phone (same Wi-Fi), or press `a` for an Android emulator.
After changing `.env`, restart with `npx expo start -c`.

## 3. What to test

- Sign up, sign in, close the app fully and reopen: you should still be signed in. Sign out returns to Sign In.
- Add income and expense transactions; check Dashboard, Transactions and Budgets update.
- Add a receipt photo: tap **Take Receipt Photo**, allow the camera, save, then open the transaction. Also try refusing the camera: you should see a notice, and saving still works.
- Delete a transaction (confirm dialog).
- Settings > Dark theme, then close and reopen the app: the choice is kept.
- Make a second account: it must not see the first account's data (Row Level Security).

## Project layout

```
src/app          screens and navigation (Expo Router)
src/components   shared UI pieces
src/context      Auth, Finance and Theme state
src/schemas      Zod validation rules for the 4 forms
src/lib          Supabase client, money/date helpers, budget maths
supabase/        schema.sql (tables, RLS, storage policies)
```

## Check the code

```bash
npx tsc --noEmit
```

## Push to GitHub

```bash
git init
git add .
git commit -m "PennyPilot phase 3"
git branch -M main
git remote add origin https://github.com/<your-username>/pennypilot.git
git push -u origin main
```

Then on GitHub: repo **Settings > Collaborators > Add people**, and add your instructor.
`.env` is git-ignored, so your keys are never pushed.
