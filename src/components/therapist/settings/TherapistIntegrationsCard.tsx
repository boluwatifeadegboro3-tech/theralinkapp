import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Plug, Calendar, Video, CreditCard } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/integrations/supabase/client'

type Connection = {
  provider: string
  account_email: string | null
}

export function TherapistIntegrationsCard() {
  const { t } = useTranslation('therapist')
  const { user } = useAuth()
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState<string | null>(null)

  const fetchConnections = async () => {
    if (!user) {
      setLoading(false)
      return
    }
    const { data } = await supabase
      .from('therapist_oauth_connections')
      .select('provider, account_email')
      .eq('therapist_user_id', user.id)
    setConnections(data ?? [])
    setLoading(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchConnections()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const handleConnect = async (provider: 'google' | 'zoom') => {
    if (!user) return
    setConnecting(provider)
    try {
      const { data, error } = await supabase.functions.invoke(`oauth-${provider}-start`, {
        body: { origin: window.location.origin },
      })
      if (error || !data?.url) {
        console.error(`${provider} start failed`, error, data)
        return
      }
      window.location.href = data.url
    } finally {
      setConnecting(null)
    }
  }

  const handleDisconnect = async (provider: 'google' | 'zoom') => {
    if (!user) return
    await supabase
      .from('therapist_oauth_connections')
      .delete()
      .eq('therapist_user_id', user.id)
      .eq('provider', provider)
    await fetchConnections()
  }

  const google = connections.find((c) => c.provider === 'google')
  const zoom = connections.find((c) => c.provider === 'zoom')

  return (
    <Card>
    <CardContent className="p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Plug className="h-4 w-4 text-primary" /> {t('therapistIntegrationsCard.title')}
      </h3>
      <div className="space-y-3">
        {/* Google Calendar */}
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
          <div className="flex items-start gap-3 min-w-0">
            <Calendar className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">{t('therapistIntegrationsCard.googleCalendar')}</p>
              <p className="text-xs text-muted-foreground truncate">
                {google?.account_email ? t('therapistIntegrationsCard.connectedAs', { email: google.account_email }) : t('therapistIntegrationsCard.syncSessions')}
              </p>
            </div>
          </div>
          {google ? (
            <Button variant="outline" size="sm" onClick={() => handleDisconnect('google')}>
              {t('therapistIntegrationsCard.disconnect')}
            </Button>
          ) : (
            <Button size="sm" onClick={() => handleConnect('google')} disabled={connecting === 'google'}>
              {connecting === 'google' ? <BrandLoader className="h-3.5 w-3.5 animate-spin" /> : t('therapistIntegrationsCard.connect')}
            </Button>
          )}
        </div>

        {/* Zoom */}
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
          <div className="flex items-start gap-3 min-w-0">
            <Video className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">{t('therapistIntegrationsCard.zoom')}</p>
              <p className="text-xs text-muted-foreground truncate">
                {zoom?.account_email ? t('therapistIntegrationsCard.connectedAs', { email: zoom.account_email }) : t('therapistIntegrationsCard.generateMeetingLinks')}
              </p>
            </div>
          </div>
          {zoom ? (
            <Button variant="outline" size="sm" onClick={() => handleDisconnect('zoom')}>
              {t('therapistIntegrationsCard.disconnect')}
            </Button>
          ) : (
            <Button size="sm" onClick={() => handleConnect('zoom')} disabled={connecting === 'zoom'}>
              {connecting === 'zoom' ? <BrandLoader className="h-3.5 w-3.5 animate-spin" /> : t('therapistIntegrationsCard.connect')}
            </Button>
          )}
        </div>

        {/* Stripe */}
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
          <div className="flex items-start gap-3">
            <CreditCard className="h-4 w-4 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">{t('therapistIntegrationsCard.stripe')}</p>
              <p className="text-xs text-muted-foreground">{t('therapistIntegrationsCard.stripeDesc')}</p>
            </div>
          </div>
          <Badge variant="default" className="shrink-0">{t('therapistIntegrationsCard.connected')}</Badge>
        </div>
      </div>
      {loading && <p className="text-xs text-muted-foreground">{t('therapistIntegrationsCard.loadingConnectionStatus')}</p>}
    </CardContent>
    </Card>
  )
}
