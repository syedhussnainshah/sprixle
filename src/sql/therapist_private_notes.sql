-- Migration: Add therapist private notes table
-- Description: Create a secure table for therapists to store private notes about journal entries

-- Create the therapist_private_notes table
create table therapist_private_notes (
  id uuid primary key default gen_random_uuid(),
  therapist_id uuid references auth.users(id) on delete cascade,
  journal_entry_id uuid references daily_journaling(id) on delete cascade,
  note text not null,
  is_private boolean default true, -- always true for therapist notes
  visible_to_ai boolean default false, -- explicitly hidden from AI
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
  
  -- Remove unique constraint to allow multiple notes per entry
);

-- Enable Row Level Security
alter table therapist_private_notes enable row level security;

-- 1️⃣ Insert policy - Therapists can only add notes for themselves
create policy "therapists_can_add_private_notes"
on therapist_private_notes
for insert
to authenticated
with check (
  auth.uid() = therapist_id
);

-- 2️⃣ Select policy - Therapists can only view their own notes
create policy "therapists_can_view_own_notes"
on therapist_private_notes
for select
to authenticated
using (
  auth.uid() = therapist_id
);

-- 3️⃣ Update policy - Therapists can only update their own notes
create policy "therapists_can_update_own_notes"
on therapist_private_notes
for update
to authenticated
using (
  auth.uid() = therapist_id
);

-- 4️⃣ Delete policy - Therapists can only delete their own notes
create policy "therapists_can_delete_own_notes"
on therapist_private_notes
for delete
to authenticated
using (
  auth.uid() = therapist_id
);

-- Add indexes for better performance
create index idx_therapist_private_notes_therapist_id on therapist_private_notes(therapist_id);
create index idx_therapist_private_notes_journal_entry_id on therapist_private_notes(journal_entry_id);
create index idx_therapist_private_notes_created_at on therapist_private_notes(created_at desc);

-- Add trigger to update the updated_at column
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_therapist_private_notes_updated_at
  before update on therapist_private_notes
  for each row
  execute function update_updated_at_column();

-- Add comments for documentation
comment on table therapist_private_notes is 'Private notes that therapists can add to journal entries. These notes are confidential and hidden from AI processing.';
comment on column therapist_private_notes.is_private is 'Always true for therapist notes - ensures privacy';
comment on column therapist_private_notes.visible_to_ai is 'Always false for therapist notes - explicitly hidden from AI processing';
comment on column therapist_private_notes.note is 'The private note content from the therapist';