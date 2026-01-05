-- Create client goals table for tracking personal goals
CREATE TABLE IF NOT EXISTS client_goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create therapist messages table for communication
CREATE TABLE IF NOT EXISTS therapist_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'general' CHECK (message_type IN ('general', 'feedback', 'reminder')),
  read_by_client BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add RLS policies
ALTER TABLE client_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE therapist_messages ENABLE ROW LEVEL SECURITY;

-- Goals policies
CREATE POLICY "Users can view own goals" ON client_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goals" ON client_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals" ON client_goals FOR UPDATE USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "Therapists can insert messages" ON therapist_messages FOR INSERT WITH CHECK (auth.uid() = therapist_id);
CREATE POLICY "Clients can view their messages" ON therapist_messages FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Therapists can view their sent messages" ON therapist_messages FOR SELECT USING (auth.uid() = therapist_id);
CREATE POLICY "Clients can update read status" ON therapist_messages FOR UPDATE USING (auth.uid() = client_id);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_client_goals_user_id ON client_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_client_goals_status ON client_goals(status);
CREATE INDEX IF NOT EXISTS idx_therapist_messages_client_id ON therapist_messages(client_id);
CREATE INDEX IF NOT EXISTS idx_therapist_messages_therapist_id ON therapist_messages(therapist_id);
CREATE INDEX IF NOT EXISTS idx_therapist_messages_read_status ON therapist_messages(read_by_client);