import { useTranslation } from 'react-i18next'
import { Video } from 'lucide-react'

/**
 * Video calls are built into Theralink (every join goes through /session/:id
 * and the video-room function), so there is nothing to connect. The old
 * Google Calendar and Zoom "Connect" buttons stored a sign-in that nothing
 * used; sessions reach outside calendars through the calendar feed instead.
 */
export function TherapistIntegrationsCard() {
  const { t } = useTranslation('therapist')
  return (
    <div className="flex items-start gap-3 rounded-[20px] border border-card-border bg-card px-4 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest" aria-hidden="true">
        <Video className="h-4 w-4" strokeWidth={1.8} />
      </span>
      <div>
        <p className="text-[15px] font-semibold text-foreground">{t('therapistIntegrationsCard.videoTitle', 'Video calls')}</p>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">
          {t('therapistIntegrationsCard.videoBody', 'Built in. Each session has its own private room, opened from the session. Nothing to connect.')}
        </p>
      </div>
    </div>
  )
}
