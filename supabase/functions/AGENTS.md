# Backend function rules

- Therapist calendar subscriptions are served only by `therapist-calendar-feed` from a per-therapist secret reachable solely through the calendar-feed token RPCs; events never carry client names, since the feed is copied to outside calendar services.
