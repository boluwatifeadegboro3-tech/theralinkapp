import { useState, useEffect } from 'react'
import { Plug, Calendar, Video, CreditCard, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/integrations/supabase/client'

type Connection = {
  provider: string
  account_email: string | null
}

export function TherapistIntegrationsCard() {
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
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Plug className="h-4 w-4 text-primary" /> Connected integrations
      </h3>
      <div className="space-y-3">
        {/* Google Calendar */}
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
          <div className="flex items-start gap-3 min-w-0">
            <Calendar className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">Google Calendar</p>
              <p className="text-xs text-muted-foreground truncate">
                {google?.account_email ? `Connected as ${google.account_email}` : 'Sync sessions and availability.'}
              </p>
            </div>
          </div>
          {google ? (
            <Button variant="outline" size="sm" onClick={() => handleDisconnect('google')}>
              Disconnect
            </Button>
          ) : (
            <Button size="sm" onClick={() => handleConnect('google')} disabled={connecting === 'google'}>
              {connecting === 'google' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Connect'}
            </Button>
          )}
        </div>

        {/* Zoom */}
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
          <div className="flex items-start gap-3 min-w-0">
            <Video className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">Zoom</p>
              <p className="text-xs text-muted-foreground truncate">
                {zoom?.account_email ? `Connected as ${zoom.account_email}` : 'Generate meeting links for video sessions.'}
              </p>
            </div>
          </div>
          {zoom ? (
            <Button variant="outline" size="sm" onClick={() => handleDisconnect('zoom')}>
              Disconnect
            </Button>
          ) : (
            <Button size="sm" onClick={() => handleConnect('zoom')} disabled={connecting === 'zoom'}>
              {connecting === 'zoom' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Connect'}
            </Button>
          )}
        </div>

        {/* Stripe */}
        <div className="flex items-center justify-between gap-4 p-3 rounded-lg bg-muted/30">
          <div className="flex items-start gap-3">
            <CreditCard className="h-4 w-4 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Stripe</p>
              <p className="text-xs text-muted-foreground">Billing for your Theralink subscription.</p>
            </div>
          </div>
          <Badge variant="default" className="shrink-0">Connected</Badge>
        </div>
      </div>
      {loading && <p className="text-xs text-muted-foreground">Loading connection status…</p>}
    </div>
  )
}
