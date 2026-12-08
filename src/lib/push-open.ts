/** Sanea el `utm_content` que se envía como `notification_id` a GA4. */
export function sanitizeNotificationId(value: string | null | undefined): string {
  if (!value) return "push";
  return /^[A-Za-z0-9_-]{1,32}$/.test(value) ? value : "push";
}
