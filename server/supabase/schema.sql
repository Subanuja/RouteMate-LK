-- Passenger reports for RouteMate LK.
-- Run this once in the Supabase SQL editor.
-- The Express server uses the service role key. The browser never talks to this table.
-- Reports stay pending. There is no verified status.

create table if not exists public.passenger_reports (
  id uuid primary key,
  transport_mode text not null check (transport_mode in ('bus', 'train')),
  report_type text not null check (
    report_type in ('DELAY', 'CANCELLATION', 'OVERCROWDING', 'ROUTE_CHANGE', 'OTHER')
  ),
  service_id text,
  stop_id text,
  description text not null default '' check (char_length(description) <= 240),
  reported_at timestamptz not null,
  status text not null default 'PENDING_REVIEW' check (status = 'PENDING_REVIEW'),
  source text not null default 'PASSENGER_SUBMITTED' check (source = 'PASSENGER_SUBMITTED'),
  constraint passenger_reports_have_a_place check (service_id is not null or stop_id is not null)
);

alter table public.passenger_reports enable row level security;

revoke all on table public.passenger_reports from anon, authenticated;
grant select, insert, update, delete on table public.passenger_reports to service_role;

-- Sample passenger reports. These are demonstration notes, not confirmed delays.
insert into public.passenger_reports (
  id, transport_mode, report_type, service_id, stop_id, description, reported_at, status, source
) values
  (
    '06672ab6-f4cd-44f0-858f-6a44ef4f146a',
    'bus',
    'DELAY',
    'bus-colombo-kandy-0645',
    'colombo-fort',
    'Sample report: the demonstration bus was noted late at Colombo Fort. This is not a confirmed delay.',
    '2026-11-28T06:48:16.953Z',
    'PENDING_REVIEW',
    'PASSENGER_SUBMITTED'
  ),
  (
    '8b1d4c2e-6a70-4f1a-9c33-2e5a7b9d01c4',
    'train',
    'DELAY',
    'train-colombo-kandy-0630',
    'kandy',
    'Sample report: a passenger noted the demonstration morning train arriving late at Kandy. Not verified.',
    '2026-11-28T07:10:00.000Z',
    'PENDING_REVIEW',
    'PASSENGER_SUBMITTED'
  ),
  (
    'c3e91a55-2d44-4b8e-a1f6-90c4d7e2b618',
    'bus',
    'OVERCROWDING',
    'bus-kurunegala-dambulla-0700',
    'kurunegala',
    'Sample report: the demonstration Kurunegala to Dambulla bus was described as crowded. Not verified.',
    '2026-11-28T07:20:00.000Z',
    'PENDING_REVIEW',
    'PASSENGER_SUBMITTED'
  ),
  (
    'd74a0e18-91b2-4c55-8e70-3f6a1c9b25de',
    'train',
    'CANCELLATION',
    'train-anuradhapura-jaffna-0800',
    'anuradhapura',
    'Sample report: the demonstration Anuradhapura to Jaffna train was marked cancelled. Not a live notice.',
    '2026-11-28T07:30:00.000Z',
    'PENDING_REVIEW',
    'PASSENGER_SUBMITTED'
  )
on conflict (id) do nothing;

notify pgrst, 'reload schema';
