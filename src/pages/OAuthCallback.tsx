import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { supabase } from '@/integrations/supabase/client'
import { CheckCircle2, AlertCircle } from 'lucide-react'

export default function OAuthCallback() {
  const { t } = useTranslation('common')
  const { provider } = useParams<{ provider: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'working' | 'success' | 'error'>('working')
  const [message, setMessage] = useState(t('oauthCallback.completing'))

  useEffect(() => {
    if (provider !== 'google' && provider !== 'zoom') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- validates the route param and syncs error state; not render-computable since it also drives the async OAuth exchange below
      setStatus('error')
      setMessage(t('oauthCallback.unknownProvider'))
      return
    }

    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const providerError = searchParams.get('error')

    if (providerError) {
      setStatus('error')
      setMessage(t('oauthCallback.providerError', { error: providerError }))
      return
    }
    if (!code || !state) {
      setStatus('error')
      setMessage(t('oauthCallback.missingCode'))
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
        setMessage(t('oauthCallback.connectFailed'))
        console.error('OAuth callback failed', error, data)
        return
      }
      setStatus('success')
      setMessage(t('oauthCallback.connectedDescription'))
      window.setTimeout(() => navigate('/therapist?tab=settings'), 1500)
    })()

    return () => {
      cancelled = true
    }
  }, [provider, searchParams, navigate, t])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-sm w-full rounded-2xl border border-border bg-card p-8 text-center space-y-4">
        {status === 'working' && <BrandLoader className="mx-auto h-8 w-8 animate-spin text-primary" />}
        {status === 'success' && <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />}
        {status === 'error' && <AlertCircle className="mx-auto h-8 w-8 text-destructive" />}
        <h1 className="text-lg font-semibold text-foreground">
          {status === 'success' ? t('oauthCallback.connected') : status === 'error' ? t('oauthCallback.connectionFailed') : t('oauthCallback.connecting')}
        </h1>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  )
}
