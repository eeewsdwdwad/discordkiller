/**
 * ARIA Live Region component for screen reader announcements
 * This component should be rendered once at the root level
 */
export function AriaAnnouncer() {
  return (
    <>
      {/* Polite announcements - don't interrupt current speech */}
      <div
        id="aria-announcer-polite"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />

      {/* Assertive announcements - interrupt current speech */}
      <div
        id="aria-announcer-assertive"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
      />
    </>
  );
}
