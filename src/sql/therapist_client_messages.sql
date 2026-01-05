-- Migration: Create therapist_client_messages table
-- Description: Create a table for bidirectional messaging between therapists and clients

-- Create the new table structure
create table therapist_client_messages (
  id uuid primary key default gen_random_uuid(),

  therapist_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references auth.users(id) on delete cascade,

  sender_id uuid not null references auth.users(id) on delete cascade, -- who sent the message
  receiver_id uuid not null references auth.users(id) on delete cascade, -- who receives it

  message text not null,
  is_read boolean default false,

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable Row Level Security
alter table therapist_client_messages enable row level security;

-- Policy: Therapists can view messages where they are sender or receiver
create policy "Therapists can view their messages" on therapist_client_messages
  for select using (
    auth.uid() = therapist_id OR 
    auth.uid() = sender_id OR 
    auth.uid() = receiver_id
  );

-- Policy: Therapists can insert messages where they are the sender
create policy "Therapists can send messages" on therapist_client_messages
  for insert with check (auth.uid() = sender_id);

-- Policy: Users can update read status for messages they receive
create policy "Users can update read status" on therapist_client_messages
  for update using (auth.uid() = receiver_id);

-- Add indexes for better performance
create index idx_therapist_client_messages_therapist_id on therapist_client_messages(therapist_id);
create index idx_therapist_client_messages_client_id on therapist_client_messages(client_id);
create index idx_therapist_client_messages_sender_id on therapist_client_messages(sender_id);
create index idx_therapist_client_messages_receiver_id on therapist_client_messages(receiver_id);
create index idx_therapist_client_messages_is_read on therapist_client_messages(is_read);
create index idx_therapist_client_messages_created_at on therapist_client_messages(created_at desc);

-- Add trigger to update the updated_at column
create or replace function update_therapist_client_messages_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_therapist_client_messages_updated_at
  before update on therapist_client_messages
  for each row
  execute function update_therapist_client_messages_updated_at();

-- Add comments for documentation
comment on table therapist_client_messages is 'Bidirectional messaging between therapists and clients';
comment on column therapist_client_messages.therapist_id is 'The therapist in this relationship';
comment on column therapist_client_messages.client_id is 'The client in this relationship';
comment on column therapist_client_messages.sender_id is 'Who sent this message (either therapist or client)';
comment on column therapist_client_messages.receiver_id is 'Who receives this message (either therapist or client)';
comment on column therapist_client_messages.is_read is 'Whether the message has been read by the receiver';