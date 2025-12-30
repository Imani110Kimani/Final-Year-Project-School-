// Script to migrate FAQ data from faq.json to the database
const fs = require('fs');
const path = require('path');
const { Faq } = require('./models');
const sequelize = require('./db');

async function migrateFaq() {
  const faqPath = path.join(__dirname, 'faq.json');
  const faqs = JSON.parse(fs.readFileSync(faqPath, 'utf8'));
  await sequelize.sync();
  for (const f of faqs) {
    await Faq.findOrCreate({ where: { question: f.question }, defaults: { answer: f.answer } });
  }
  console.log('FAQ migration complete.');
  process.exit(0);
}

migrateFaq().catch(err => { console.error(err); process.exit(1); });
