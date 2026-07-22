import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

export default function OAuthCallback() {
  const { provider } = useParams<{ provider: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'working' | 'success' | 'error'>('working')
  const [message, setMessage] = useState('Completing connection…')

  useEffect(() => {
    if (provider !== 'google' && provider !== 'zoom') {
      setStatus('error')
      setMessage('Unknown integration provider.')
      return
    }

    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const providerError = searchParams.get('error')

    if (providerError) {
      setStatus('error')
      setMessage(`Provider error: ${providerError}`)
      return
    }
    if (!code || !state) {
      setStatus('error')
      setMessage('Authorization code or state is missing. Please try again.')
      return
    }

    let cancelled = false
    ;(async () => {
      const redirect_uri = `${window.location.origin}/integrations/${provider}/callback`
      const { data, error } = await supabase.functions.invoke(`oauth-${provider}-callback`, {
        body: { code, state, redirect_uri },
      })
      if (cancelled) return
      if (error || !data?.ok) {
        setStatus('error')
        setMessage('Could not connect the integration. Please try again or email info@theralinkapp.me.')
        console.error('OAuth callback failed', error, data)
        return
      }
      setStatus('success')
      setMessage('Connected successfully.')
      window.setTimeout(() => navigate('/therapist?tab=settings'), 1500)
    })()

    return () => {
      cancelled = true
    }
  }, [provider, searchParams, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-sm w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
        {status === 'working' && <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />}
        {status === 'success' && <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />}
        {status === 'error' && <AlertCircle className="mx-auto h-8 w-8 text-destructive" />}
        <h1 className="text-lg font-semibold text-foreground">
          {status === 'success' ? 'Connected' : status === 'error' ? 'Connection failed' : 'Connecting…'}
        </h1>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  )
}
