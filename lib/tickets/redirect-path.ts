export function getTicketRedirectPath(tickets: { id: string }[]): string {
  if (tickets.length === 1) {
    return `/my-tickets/${tickets[0].id}`;
  }

  return "/my-tickets";
}
