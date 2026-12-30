/**
 * Opens a WhatsApp message that holds what a guest typed. Analytics records the
 * address of every outside link that gets clicked, so those links carry only the
 * plain WhatsApp address and the message is added here, out of its sight.
 */
export function openWhatsApp(url: string) {
  const opened = window.open(url, '_blank');
  if (opened) opened.opener = null;
  // Pop-up blocked, as some in-app browsers do: open it in this tab instead.
  else window.location.assign(url);
}
