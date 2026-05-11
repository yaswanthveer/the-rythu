import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET() {
  const { data, error } = await supabase
    .from('site_content')
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const content = {};
  if (data) {
    data.forEach(item => {
      content[item.id] = item.content;
    });
  }

  return NextResponse.json(content, {
    headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' }
  });
}
