const assert = require('node:assert/strict');
const test = require('node:test');

const { parseTicketDate, summarizeTickets, toMoney } = require('../src/summary');

test('toMoney converts numeric strings and falls back to zero', () => {
  assert.equal(toMoney('35.50'), 35.5);
  assert.equal(toMoney(''), 0);
  assert.equal(toMoney(undefined), 0);
});

test('parseTicketDate handles NYC Open Data date strings', () => {
  const date = parseTicketDate('07/26/2019');

  assert.equal(date.getUTCFullYear(), 2019);
  assert.equal(date.getUTCMonth(), 6);
  assert.equal(date.getUTCDate(), 26);
});

test('summarizeTickets totals fines, payments, interest, due amounts, and yearly breakdowns', () => {
  const summary = summarizeTickets([
    {
      summons_number: '1',
      issue_date: '07/26/2019',
      violation: 'NO PARKING',
      fine_amount: '35',
      penalty_amount: '10',
      interest_amount: '1.25',
      reduction_amount: '0',
      payment_amount: '46.25',
      amount_due: '0',
    },
    {
      summons_number: '2',
      issue_date: '01/02/2020',
      violation: 'EXPIRED METER',
      fine_amount: '65',
      penalty_amount: '0',
      interest_amount: '0',
      reduction_amount: '5',
      payment_amount: '20',
      amount_due: '40',
    },
    {
      summons_number: '3',
      issue_date: '03/03/2020',
      violation: 'DOUBLE PARKING',
      fine_amount: '115',
      penalty_amount: '30',
      interest_amount: '3',
      reduction_amount: '0',
      payment_amount: '0',
      amount_due: '148',
    },
  ]);

  assert.equal(summary.ticketCount, 3);
  assert.deepEqual(summary.totals, {
    fineAmount: 215,
    penaltyAmount: 40,
    interestAmount: 4.25,
    reductionAmount: 5,
    paymentAmount: 66.25,
    amountDue: 188,
  });
  assert.equal(summary.firstTicket.summonsNumber, '1');
  assert.equal(summary.lastTicket.summonsNumber, '3');
  assert.deepEqual(summary.fineBreakdownByYear, [
    {
      year: '2019',
      ticketCount: 1,
      fineAmount: 35,
      paymentAmount: 0,
    },
    {
      year: '2020',
      ticketCount: 2,
      fineAmount: 180,
      paymentAmount: 0,
    },
  ]);
  assert.deepEqual(summary.paymentBreakdownByYear, [
    {
      year: '2019',
      ticketCount: 1,
      fineAmount: 0,
      paymentAmount: 46.25,
    },
    {
      year: '2020',
      ticketCount: 2,
      fineAmount: 0,
      paymentAmount: 20,
    },
  ]);
});
