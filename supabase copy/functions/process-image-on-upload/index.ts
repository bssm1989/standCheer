import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { record } = await req.json()
    
    if (!record || !record.name) {
      throw new Error('Invalid payload')
    }

    // Download image from storage
    const { data: fileData, error: downloadError } = await supabaseClient
      .storage
      .from('pattern-images')
      .download(record.name)

    if (downloadError) {
      throw downloadError
    }

    // Process image (simplified for now - in real implementation, you'd use image processing library)
    // For demo purposes, we'll generate a sample pattern
    const gridSize = { rows: 50, cols: 50 }
    const totalPixels = gridSize.rows * gridSize.cols
    
    // Generate random pattern for demo (0 = black, 1 = white)
    const colorData = Array.from({ length: totalPixels }, () => Math.random() > 0.5 ? 1 : 0)

    // Insert processed data into patterns table
    const { error: insertError } = await supabaseClient
      .from('patterns')
      .insert({
        name: record.name.replace(/\.[^/.]+$/, ''), // Remove file extension
        grid_size: gridSize,
        image_path: record.name,
        color_data: colorData
      })

    if (insertError) {
      throw insertError
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 },
    )
  }
})