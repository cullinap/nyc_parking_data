function toMoney(value) {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : 0;
}

function parseTicketDate(value) {
  if (!value) {
    return null;
  }

  const match = String(value).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    const [, month, day, year] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getTicketYear(ticket) {
  const date = parseTicketDate(ticket.issue_date);
  return date ? String(date.getUTCFullYear()) : 'Unknown';
}

function addBreakdownValue(breakdown, year, fieldName, amount) {
  if (!breakdown.has(year)) {
    breakdown.set(year, {
      year,
      ticketCount: 0,
      fineAmount: 0,
      paymentAmount: 0,
    });
  }

  const row = breakdown.get(year);
  row.ticketCount += 1;
  row[fieldName] += amount;
}

function byYearAscending(a, b) {
  if (a.year === 'Unknown') {
    return 1;
  }

  if (b.year === 'Unknown') {
    return -1;
  }

  return Number(a.year) - Number(b.year);
}

function byIssueDateAscending(a, b) {
  const aDate = parseTicketDate(a.issue_date);
  const bDate = parseTicketDate(b.issue_date);

  if (!aDate && !bDate) {
    return 0;
  }

  if (!aDate) {
    return 1;
  }

  if (!bDate) {
    return -1;
  }

  return aDate - bDate;
}

function createTicketPreview(ticket) {
  if (!ticket) {
    return null;
  }

  return {
    summonsNumber: ticket.summons_number || 'N/A',
    issueDate: ticket.issue_date || 'N/A',
    violation: ticket.violation || 'N/A',
    fineAmount: toMoney(ticket.fine_amount),
    paymentAmount: toMoney(ticket.payment_amount),
    amountDue: toMoney(ticket.amount_due),
  };
}

function summarizeTickets(tickets) {
  const safeTickets = Array.isArray(tickets) ? tickets : [];
  const fineBreakdown = new Map();
  const paymentBreakdown = new Map();

  const totals = safeTickets.reduce(
    (memo, ticket) => {
      const fineAmount = toMoney(ticket.fine_amount);
      const penaltyAmount = toMoney(ticket.penalty_amount);
      const interestAmount = toMoney(ticket.interest_amount);
      const reductionAmount = toMoney(ticket.reduction_amount);
      const paymentAmount = toMoney(ticket.payment_amount);
      const amountDue = toMoney(ticket.amount_due);
      const year = getTicketYear(ticket);

      memo.fineAmount += fineAmount;
      memo.penaltyAmount += penaltyAmount;
      memo.interestAmount += interestAmount;
      memo.reductionAmount += reductionAmount;
      memo.paymentAmount += paymentAmount;
      memo.amountDue += amountDue;

      addBreakdownValue(fineBreakdown, year, 'fineAmount', fineAmount);
      addBreakdownValue(paymentBreakdown, year, 'paymentAmount', paymentAmount);

      return memo;
    },
    {
      fineAmount: 0,
      penaltyAmount: 0,
      interestAmount: 0,
      reductionAmount: 0,
      paymentAmount: 0,
      amountDue: 0,
    },
  );

  const chronologicalTickets = [...safeTickets].sort(byIssueDateAscending);

  return {
    ticketCount: safeTickets.length,
    totals,
    firstTicket: createTicketPreview(chronologicalTickets[0]),
    lastTicket: createTicketPreview(chronologicalTickets[chronologicalTickets.length - 1]),
    fineBreakdownByYear: [...fineBreakdown.values()].sort(byYearAscending),
    paymentBreakdownByYear: [...paymentBreakdown.values()].sort(byYearAscending),
  };
}

module.exports = {
  parseTicketDate,
  summarizeTickets,
  toMoney,
};
