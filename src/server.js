const { createApp } = require('./app');

const port = process.env.PORT || 3000;
const app = createApp();

app.listen(port, () => {
  console.log(`NYC parking ticket lookup listening on port ${port}`);
});
