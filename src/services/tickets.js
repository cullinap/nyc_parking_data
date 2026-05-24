const axios = require('axios');

const DATASET_URL = 'https://data.cityofnewyork.us/resource/nc67-uf89.json';
const PAGE_SIZE = 50000;

const FIELDS = [
  'plate',
  'state',
  'license_type',
  'summons_number',
  'issue_date',
  'violation_time',
  'violation',
  'judgment_entry_date',
  'fine_amount',
  'penalty_amount',
  'interest_amount',
  'reduction_amount',
  'payment_amount',
  'amount_due',
  'precinct',
  'county',
  'issuing_agency',
];

function normalizePlate(plate) {
  return String(plate || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function escapeSoqlString(value) {
  return String(value).replace(/'/g, "''");
}

async function fetchTicketsByPlate(plate, { httpClient = axios } = {}) {
  const normalizedPlate = normalizePlate(plate);

  if (!normalizedPlate) {
    throw new Error('Please enter a license plate.');
  }

  const headers = {};
  if (process.env.NYC_OPEN_DATA_APP_TOKEN) {
    headers['X-App-Token'] = process.env.NYC_OPEN_DATA_APP_TOKEN;
  }

  const tickets = [];
  let offset = 0;
  let page = [];

  do {
    const response = await httpClient.get(DATASET_URL, {
      headers,
      params: {
        $select: FIELDS.join(','),
        $where: `plate = '${escapeSoqlString(normalizedPlate)}'`,
        $limit: PAGE_SIZE,
        $offset: offset,
      },
      timeout: 15000,
    });

    page = Array.isArray(response.data) ? response.data : [];
    tickets.push(...page);
    offset += PAGE_SIZE;
  } while (page.length === PAGE_SIZE);

  return {
    plate: normalizedPlate,
    tickets,
  };
}

module.exports = {
  DATASET_URL,
  fetchTicketsByPlate,
  normalizePlate,
};
