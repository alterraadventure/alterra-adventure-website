-- ALTERRA ADVENTURE — initial database schema
-- 1) Create your Supabase project.
-- 2) Replace OWNER_EMAIL_CHANGE_ME below with the exact owner email.
-- 3) Run this entire file in Supabase SQL Editor.
-- IMPORTANT: Never put the service_role key in the browser or in .env VITE_ variables.

create extension if not exists pgcrypto;

create or replace function public.is_alterra_owner()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() ->> 'email') = 'OWNER_EMAIL_CHANGE_ME', false);
$$;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  full_name text not null,
  phone text not null,
  email text,
  destination text not null,
  trip_date date not null,
  participant_count integer not null check (participant_count between 1 and 100),
  departure_time text not null,
  pickup_address text not null,
  pickup_maps text,
  dropoff_address text not null,
  dropoff_maps text,
  guide_option text not null default 'Konsultasikan dahulu',
  experience text,
  health_notes text,
  emergency_name text not null,
  emergency_relation text not null,
  emergency_phone text not null,
  participants text,
  notes text,
  booking_status text not null default 'pending'
    check (booking_status in ('pending','checking','awaiting_payment','confirmed','completed','cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','paid','refunded')),
  total_price bigint not null default 0 check (total_price >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  description text not null,
  amount bigint not null check (amount > 0),
  expense_date date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
alter table public.expenses enable row level security;

-- Public can submit booking requests only in the initial unpaid/pending state.
-- Public cannot read booking rows or access other customers' personal data.
drop policy if exists "public can submit booking requests" on public.bookings;
create policy "public can submit booking requests"
on public.bookings for insert to anon, authenticated
with check (
  booking_status = 'pending'
  and payment_status = 'unpaid'
  and total_price = 0
);

drop policy if exists "owner can read bookings" on public.bookings;
create policy "owner can read bookings"
on public.bookings for select to authenticated
using (public.is_alterra_owner());

drop policy if exists "owner can update bookings" on public.bookings;
create policy "owner can update bookings"
on public.bookings for update to authenticated
using (public.is_alterra_owner())
with check (public.is_alterra_owner());

drop policy if exists "owner can read expenses" on public.expenses;
create policy "owner can read expenses"
on public.expenses for select to authenticated
using (public.is_alterra_owner());

drop policy if exists "owner can insert expenses" on public.expenses;
create policy "owner can insert expenses"
on public.expenses for insert to authenticated
with check (public.is_alterra_owner());

drop policy if exists "owner can update expenses" on public.expenses;
create policy "owner can update expenses"
on public.expenses for update to authenticated
using (public.is_alterra_owner())
with check (public.is_alterra_owner());

drop policy if exists "owner can delete expenses" on public.expenses;
create policy "owner can delete expenses"
on public.expenses for delete to authenticated
using (public.is_alterra_owner());

create index if not exists bookings_created_at_idx on public.bookings(created_at desc);
create index if not exists bookings_trip_date_idx on public.bookings(trip_date);
create index if not exists bookings_code_idx on public.bookings(booking_code);
create index if not exists expenses_date_idx on public.expenses(expense_date desc);

-- Create the owner account in Supabase Authentication > Users.
-- The email must exactly match OWNER_EMAIL_CHANGE_ME above.
-- Enable email confirmation and use a strong password.
