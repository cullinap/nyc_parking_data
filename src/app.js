const path = require('node:path');
const express = require('express');
const { engine } = require('express-handlebars');

const { fetchTicketsByPlate } = require('./services/tickets');
const { summarizeTickets } = require('./summary');

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value) || 0);
}

function createApp() {
  const app = express();

  app.engine(
    'handlebars',
    engine({
      defaultLayout: 'main',
      helpers: {
        formatCurrency,
      },
    }),
  );
  app.set('view engine', 'handlebars');
  app.set('views', path.join(__dirname, '..', 'views'));

  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/', (req, res) => {
    res.render('home', {
      title: 'NYC Parking Ticket Lookup',
      plate: '',
    });
  });

  app.get('/lookup', async (req, res) => {
    const plate = req.query.plate;

    try {
      const result = await fetchTicketsByPlate(plate);
      const summary = summarizeTickets(result.tickets);

      res.render('home', {
        title: 'NYC Parking Ticket Lookup',
        plate: result.plate,
        summary,
        tickets: result.tickets,
        noResults: summary.ticketCount === 0,
      });
    } catch (error) {
      res.status(400).render('home', {
        title: 'NYC Parking Ticket Lookup',
        plate: plate || '',
        error: error.message || 'Unable to look up that license plate right now.',
      });
    }
  });

  return app;
}

module.exports = {
  createApp,
  formatCurrency,
};
