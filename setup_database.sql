-- Create License Keys Table
CREATE TABLE IF NOT EXISTS public.license_keys (
    key TEXT PRIMARY KEY,
    duration TEXT DEFAULT '1_week' NOT NULL,
    is_activated BOOLEAN DEFAULT false NOT NULL,
    activated_at TIMESTAMP WITH TIME ZONE,
    activated_by TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Users Table (for pre-registration)
CREATE TABLE IF NOT EXISTS public.users (
    email TEXT PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create User Sessions Table (database-backed token persistence)
CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    ip_address TEXT,
    token TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Create Tasks Table referencing the Email (for persistence across key renewals)
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    title TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    order_index INTEGER DEFAULT 0 NOT NULL
);

-- ========================================================
-- MIGRATION: RUN THESE IN THE SUPABASE SQL EDITOR TO UPDATE
-- ========================================================
--
-- CREATE TABLE IF NOT EXISTS public.users (
--     email TEXT PRIMARY KEY,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
-- );
--
-- CREATE TABLE IF NOT EXISTS public.user_sessions (
--     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--     email TEXT NOT NULL,
--     ip_address TEXT,
--     token TEXT NOT NULL UNIQUE,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
--     expires_at TIMESTAMP WITH TIME ZONE NOT NULL
-- );
--
-- ALTER TABLE public.license_keys ADD COLUMN IF NOT EXISTS activated_by TEXT;
