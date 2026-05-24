NYC parking ticket lookup
=========================

Express/Handlebars web app for looking up NYC parking ticket records by license
plate. The app queries the NYC Open Data parking ticket dataset and summarizes:

- total fine amount
- total paid
- total interest
- current amount due
- first and last ticket
- payment breakdown by year
- fine breakdown by year

## Setup

```bash
npm install
npm start
```

Open http://localhost:3000 and enter a license plate.

Set `NYC_OPEN_DATA_APP_TOKEN` if you have a Socrata app token and want higher
API limits.
